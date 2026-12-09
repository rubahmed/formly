import "server-only";

import fs from "node:fs";
import path from "node:path";
import { generateObject } from "ai";
import { z } from "zod";
import { getFastModel } from "@/lib/ai-model";

/**
 * Cultural name mapping: suggests how a person's real name maps onto U.S.
 * form name fields (Family / Given / Middle), with a reason for each option.
 *
 * Where AI is and isn't used:
 *  - Fixed rules (no AI): a one-word name goes in Family Name (USCIS Policy
 *    Manual); if the person gives their passport's surname/given lines, the
 *    first option always matches the passport.
 *  - AI: everything ambiguous (which part of an Arab, Spanish or East Asian
 *    name is the family name). The AI is grounded in
 *    content/cultural-conventions.md and must offer options, not decide.
 *  - Guard: any AI option that contains a word the person didn't type is
 *    dropped, so the AI can never invent or "correct" a name.
 * Nothing is filled into a form: the person picks an option.
 */

export type NameTradition = "auto" | "arab" | "hispanic" | "east_asian" | "single" | "other";

export type NameOption = {
  family: string;
  given: string;
  middle: string;
  explanation: string;
  basis: "passport" | "rule" | "suggestion";
};

export type NameMappingResult = {
  options: NameOption[];
  checks: string[];
  otherNamesUsed: string[];
};

const LANGUAGE_NAMES: Record<string, string> = {
  en: "English",
  es: "Spanish",
  zh: "Chinese (Simplified)",
  ar: "Arabic",
  fr: "French",
};

let referenceCache: string | null = null;
function reference(): string {
  if (referenceCache === null) {
    try {
      referenceCache = fs.readFileSync(
        path.join(process.cwd(), "content", "cultural-conventions.md"),
        "utf8",
      );
    } catch {
      referenceCache = "";
    }
  }
  return referenceCache;
}

const words = (s: string) =>
  s
    .normalize("NFC")
    .split(/[\s]+/)
    .map((w) => w.trim())
    .filter(Boolean);

/** Compare words ignoring case, so "AL-MASRI" and "Al-Masri" match. */
const key = (w: string) => w.toLocaleLowerCase().replace(/[’']/g, "'");

const optionSchema = z.object({
  family: z.string(),
  given: z.string(),
  middle: z.string(),
  explanation: z.string(),
});

const resultSchema = z.object({
  options: z.array(optionSchema).min(1).max(3),
  checks: z.array(z.string()).max(4),
  otherNamesUsed: z.array(z.string()).max(4),
});

export async function suggestNameMapping(input: {
  fullName: string;
  tradition: NameTradition;
  passportSurname?: string;
  passportGiven?: string;
  language: string;
}): Promise<NameMappingResult> {
  const full = words(input.fullName).join(" ");
  const pSurname = words(input.passportSurname ?? "").join(" ");
  const pGiven = words(input.passportGiven ?? "").join(" ");
  const languageName = LANGUAGE_NAMES[input.language] ?? "English";

  // Fixed rule: one word only → Family Name (USCIS Policy Manual Vol. 1, Pt. E, Ch. 5).
  const onlyWords = words(full);
  if (onlyWords.length === 1 && !pGiven) {
    return {
      options: [
        {
          family: onlyWords[0],
          given: "",
          middle: "",
          explanation: SINGLE_NAME_EXPLANATION[input.language] ?? SINGLE_NAME_EXPLANATION.en,
          basis: "rule",
        },
      ],
      checks: [SINGLE_NAME_CHECK[input.language] ?? SINGLE_NAME_CHECK.en],
      otherNamesUsed: [],
    };
  }

  const prompt = [
    "You help people write their real name on U.S. immigration forms (Form I-765).",
    "Use ONLY the reference below. Follow its 'Rules for the AI' exactly.",
    "",
    "TASK: Suggest 1 to 3 ways to fill Family Name, Given Name and Middle Name, best first.",
    "- Use ONLY the exact words the person typed, spelled exactly as typed. Never add, drop silently, translate, re-spell or reorder letters inside a word. Leave a field as an empty string if nothing goes there.",
    "- Every word they typed must appear in exactly one field, unless your explanation says why it should be left out (e.g. a title like Dr. or Haji) and asks them to check.",
    "- Never split compound names (Abd al-Rahman, María José, Ahmad Khan). Keep both Spanish surnames in Family Name.",
    "- A compound is ONLY the fixed pair itself (e.g. Abd + al-Rahman). A separate name that follows it (e.g. Yusuf in 'Abd al-Rahman Yusuf Ibrahim') is a different name — in Arab naming usually the father's name — so it goes in Middle Name or is discussed as a possible family name. Never merge it into the given name and never call it part of a compound.",
    "- In explanations, say what each name part probably is (given name, father's name, grandfather's name, family or tribal name) and say 'probably' when unsure.",
    "- If passport lines are given, the first option must match them: passport surname line = Family Name; passport given line = Given (+ Middle).",
    "- Each explanation: one or two short, plain sentences saying what each part of their name is (e.g. 'Khalid is your father's name') and why it goes there.",
    "- checks: up to 4 short things to look at before choosing (e.g. 'What does the Surname line in your passport say?').",
    "- otherNamesUsed: other versions of this same name they may need to list under Other Names Used (e.g. a longer or shorter version used on other documents). Only versions built from their own words. Can be empty.",
    `- Write explanation, checks in ${languageName}. Keep the names themselves exactly as typed.`,
    "",
    `Full name as they write it: ${full}`,
    `Naming tradition they chose: ${input.tradition === "auto" ? "not sure" : input.tradition}`,
    pSurname ? `Passport surname line: ${pSurname}` : "Passport surname line: (not given)",
    pGiven ? `Passport given names line: ${pGiven}` : "Passport given names line: (not given)",
    "",
    "REFERENCE:",
    reference(),
  ].join("\n");

  const { object } = await generateObject({
    model: getFastModel(),
    schema: resultSchema,
    prompt,
  });

  // Guard: only words the person typed (in the name or passport lines).
  const allowed = new Set(
    [...words(full), ...words(pSurname), ...words(pGiven)].map(key),
  );
  const clean = (s: string) => words(s).join(" ");
  const usesOnlyTheirWords = (o: z.infer<typeof optionSchema>) =>
    [o.family, o.given, o.middle].every((field) =>
      words(field).every((w) => allowed.has(key(w)) || /^n\/a$/i.test(w)),
    );

  let options: NameOption[] = object.options
    .filter(usesOnlyTheirWords)
    .map((o) => ({
      family: clean(o.family),
      given: clean(o.given),
      middle: clean(o.middle),
      explanation: o.explanation.trim(),
      basis: "suggestion" as const,
    }));

  // Fixed rule: an Abd/Abdul compound (Abd al-Rahman, Abdul Karim) is one
  // given name, and the next name is a different person's name (usually the
  // father's). Drop options that glue that next name onto the given name.
  if (!pGiven) {
    const compoundLength = abdCompoundLength(words(full));
    if (compoundLength > 0 && words(full).length > compoundLength) {
      const compound = words(full).slice(0, compoundLength).map(key).join(" ");
      options = options.filter((o) => {
        const g = words(o.given).map(key);
        return !(g.length > compoundLength && g.slice(0, compoundLength).join(" ") === compound);
      });
      if (options.length === 0) {
        const all = words(full);
        options.push({
          given: all.slice(0, compoundLength).join(" "),
          middle: all.slice(compoundLength, -1).join(" "),
          family: all[all.length - 1],
          explanation: ABD_EXPLANATION[input.language] ?? ABD_EXPLANATION.en,
          basis: "rule",
        });
      }
    }
  }

  // Fixed rule: passport lines win. Make sure option 1 matches them exactly.
  if (pSurname || pGiven) {
    const [g1, ...rest] = words(pGiven);
    const passportOption: NameOption = {
      family: pSurname,
      given: g1 ?? "",
      middle: rest.join(" "),
      explanation: PASSPORT_EXPLANATION[input.language] ?? PASSPORT_EXPLANATION.en,
      basis: "passport",
    };
    const matchesPassport = (o: NameOption) =>
      key(o.family) === key(pSurname) &&
      key(`${o.given} ${o.middle}`.trim()) === key(pGiven);
    const aiMatch = options.find(matchesPassport);
    options = [
      aiMatch ? { ...aiMatch, basis: "passport" as const } : passportOption,
      ...options.filter((o) => !matchesPassport(o)),
    ].slice(0, 3);
  }

  // Dedupe identical splits.
  const seen = new Set<string>();
  options = options.filter((o) => {
    const k = [o.family, o.given, o.middle].map(key).join("|");
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });

  return {
    options,
    checks: object.checks.map((c) => c.trim()).filter(Boolean),
    otherNamesUsed: object.otherNamesUsed
      .map(clean)
      .filter((n) => n && words(n).every((w) => allowed.has(key(w))) && key(n) !== key(full)),
  };
}

const SINGLE_NAME_EXPLANATION: Record<string, string> = {
  en: "You have one name, so it goes in Family Name. This is USCIS's rule for single names. Leave Given Name empty or write N/A. Never write FNU or Unknown on this form.",
  es: "Tiene un solo nombre, así que va en Family Name. Es la regla de USCIS para nombres únicos. Deje Given Name vacío o escriba N/A. Nunca escriba FNU ni Unknown en este formulario.",
  zh: "您只有一个名字，所以写在 Family Name（姓）。这是 USCIS 对单一名字的规定。Given Name 留空或写 N/A。不要在此表格上写 FNU 或 Unknown。",
  ar: "لديك اسم واحد، لذلك يُكتب في Family Name. هذه قاعدة USCIS للأسماء المفردة. اترك Given Name فارغًا أو اكتب N/A. لا تكتب FNU أو Unknown في هذا النموذج.",
  fr: "Vous n'avez qu'un seul nom : il va dans Family Name. C'est la règle de l'USCIS pour les noms uniques. Laissez Given Name vide ou écrivez N/A. N'écrivez jamais FNU ni Unknown sur ce formulaire.",
};

const SINGLE_NAME_CHECK: Record<string, string> = {
  en: "If your U.S. visa or I-94 shows \"FNU\" as your first name, you may want to list that version under Other Names Used.",
  es: "Si su visa o I-94 muestra \"FNU\" como nombre, quizás deba poner esa versión en Other Names Used.",
  zh: "如果您的美国签证或 I-94 上名字写的是 \"FNU\"，可以考虑把那个版本写在 Other Names Used。",
  ar: "إذا كانت تأشيرتك أو I-94 تُظهر \"FNU\" كاسم أول، فقد ترغب في كتابة تلك الصيغة في Other Names Used.",
  fr: "Si votre visa ou votre I-94 indique \"FNU\" comme prénom, vous pouvez indiquer cette version dans Other Names Used.",
};

const PASSPORT_EXPLANATION: Record<string, string> = {
  en: "This matches your passport: the Surname line goes in Family Name, and the given names line goes in Given and Middle Name.",
  es: "Coincide con su pasaporte: la línea de apellidos va en Family Name y la de nombres en Given y Middle Name.",
  zh: "与您的护照一致：护照上的姓写在 Family Name，名写在 Given Name 和 Middle Name。",
  ar: "هذا يطابق جواز سفرك: سطر اللقب يُكتب في Family Name، وسطر الأسماء في Given وMiddle Name.",
  fr: "Cela correspond à votre passeport : la ligne du nom va dans Family Name, et celle des prénoms dans Given et Middle Name.",
};

/**
 * Length (in words) of an Abd/Abdul compound at the start of a name:
 * "Abd al-Rahman" → 2, "Abd al Rahman" → 3, "Abdul Karim" → 2, otherwise 0.
 * Single-word forms like "Abdulrahman" or "Abd-al-Rahman" need no handling.
 */
function abdCompoundLength(parts: string[]): number {
  if (parts.length < 2) return 0;
  const [first, second, third] = parts.map((p) => p.toLowerCase());
  if (!/^(abd|abdul|abdel|abdal|abdol|abdul-|abdur|abdus|ʿabd|'abd)$/.test(first)) return 0;
  if (/^(al|el|ul|ar|as|an|ad|at|az|ur|us)$/.test(second) && third) return 3;
  return 2;
}

const ABD_EXPLANATION: Record<string, string> = {
  en: "The first two words are one given name (Abd plus a name of God), so they stay together. The next name is probably your father's name, so it goes in Middle Name. The last name is probably your family name. Check your passport's Surname line.",
  es: "Las dos primeras palabras forman un solo nombre (Abd más un nombre de Dios), así que van juntas. El siguiente nombre probablemente es el de su padre, así que va en Middle Name. El último probablemente es su apellido. Revise la línea de apellidos de su pasaporte.",
  zh: "前两个词是一个名字（Abd 加上真主的一个名字），要放在一起。后面的名字可能是您父亲的名字，写在 Middle Name。最后一个可能是您的姓。请核对护照上的姓。",
  ar: "الكلمتان الأوليان اسم واحد (عبد مع اسم من أسماء الله)، لذا تبقيان معًا. الاسم التالي غالبًا اسم والدك، فيُكتب في Middle Name. والأخير غالبًا اسم العائلة. تحقق من سطر اللقب في جوازك.",
  fr: "Les deux premiers mots forment un seul prénom (Abd + un nom de Dieu) : ils restent ensemble. Le nom suivant est probablement celui de votre père : il va dans Middle Name. Le dernier est probablement votre nom de famille. Vérifiez la ligne du nom dans votre passeport.",
};
