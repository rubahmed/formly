import { suggestNameMapping, type NameTradition } from "@/lib/name-mapping";

export const runtime = "nodejs";
export const maxDuration = 30;

const TRADITIONS: NameTradition[] = ["auto", "arab", "hispanic", "east_asian", "single", "other"];

/**
 * POST { fullName, tradition?, passportSurname?, passportGiven?, language? }
 * → suggested Family / Given / Middle splits with reasons. Nothing is stored
 * on the server; the person's confirmed choice is saved only in their browser.
 */
export async function POST(req: Request) {
  let body: {
    fullName?: string;
    tradition?: string;
    passportSurname?: string;
    passportGiven?: string;
    language?: string;
  };
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const fullName = body.fullName?.trim() ?? "";
  if (!fullName || fullName.length > 200) {
    return Response.json({ error: "fullName is required (max 200 characters)" }, { status: 400 });
  }
  const tradition = TRADITIONS.includes(body.tradition as NameTradition)
    ? (body.tradition as NameTradition)
    : "auto";

  try {
    const result = await suggestNameMapping({
      fullName,
      tradition,
      passportSurname: body.passportSurname?.slice(0, 120),
      passportGiven: body.passportGiven?.slice(0, 120),
      language: body.language ?? "en",
    });
    return Response.json(result);
  } catch (e) {
    console.warn("[name-mapping] failed:", e instanceof Error ? e.message : e);
    return Response.json({ error: "Could not get suggestions" }, { status: 502 });
  }
}
