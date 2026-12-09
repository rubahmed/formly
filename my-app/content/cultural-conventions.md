# Cultural Conventions vs. U.S. Form Fields: A Sourced Reference for Form I-765

**Purpose.** formly.ai loads this document into an AI prompt. The AI uses it to *suggest* (never auto-fill) how a person's real name and details map onto U.S. government form fields. It explains each suggestion, and the user confirms it. The first target is USCIS Form I-765, Application for Employment Authorization.

**Edition checked.** Form I-765 and its instructions, **edition 08/21/25**. The I-765 page says USCIS accepts this edition and is "not accepting the 09/15/26 edition ... until further notice" after a court order ([uscis.gov/i-765](https://www.uscis.gov/i-765), checked 2026-12-09). Re-check this before relying on item numbers.

**How to read this document**
- Every rule about what a U.S. agency wants is followed by its source URL.
- **(unverified)** means no official source was found. Treat it as a reasonable practice, not a rule.
- Section 4 tags each issue as **FIXED RULE** or **AI + CONFIRM**:
  - FIXED RULE: deterministic code can handle it, with no AI.
  - AI + CONFIRM: it needs judgment and the user's confirmation.
- All personal names in examples are **fictional**, except two examples that USCIS and ICAO publish themselves.

**Not legal advice.** This is a reference for software, not legal advice. When a case is unclear, the app should tell the user to check with an accredited representative or immigration attorney.

---

## 1. How U.S. forms define name fields

### 1.1 The I-765 name fields (edition 08/21/25)

| I-765 item | Label on the form | What the instructions say |
|---|---|---|
| Part 2, 1.a–1.c | "Your Full Legal Name": **Family Name (Last Name)**, **Given Name (First Name)**, **Middle Name** | "Provide your full legal name as shown on your birth certificate or legal change of name document in the spaces provided." |
| Part 2, 2.a–4.c | "Other Names Used" (three sets of Family / Given / Middle) | "Provide all other names you have ever used, including aliases, maiden name, and nicknames. If you need extra space ... use the space provided in Part 6. Additional Information. Submit evidence of any other names you have ever used, for example, a birth certificate, marriage certificate, divorce documents, government ID, or passport identity page." |

Sources: [I-765 Instructions, Part 2, Items 1–4](https://www.uscis.gov/sites/default/files/document/forms/i-765instr.pdf) and [Form I-765, page 1](https://www.uscis.gov/sites/default/files/document/forms/i-765.pdf).

General I-765 rules that affect every name field ([I-765 Instructions, "How To Complete Form I-765"](https://www.uscis.gov/sites/default/files/document/forms/i-765instr.pdf)):
- "Type or print legibly in black ink."
- "If a question does not apply to you ... type or print 'N/A' unless otherwise directed."
- For a numeric answer of zero, "type or print 'None'."
- For extra space, use Part 6 or a separate sheet that has your name and A-Number on it.

### 1.2 How USCIS defines "legal name" (USCIS Policy Manual)

The USCIS Policy Manual, Vol. 1, Part E, Ch. 5 "Verification of Identifying Information" ([link](https://www.uscis.gov/policy-manual/volume-1-part-e-chapter-5), current as of Dec. 9, 2026) says:

- **Definition.** A full legal name is made up of a given name, middle name(s), and family name. It is one of:
  - the name at birth on the birth certificate (or other qualifying documentation);
  - the name after a legal name change; or
  - a common-law name change shown on a state-issued ID.
- **Foreign naming.** "Construction of foreign names varies from culture to culture." USCIS's own example: a Vietnamese document that reads *Nguyen [Family] Van [Middle] Nam [Given]* is recorded as legal name **Nam Van Nguyen**.
- **Name order.** "Officers should verify that the legal name entered in USCIS systems reflects U.S. customary name order": given, middle, family.
- **Single names.** "When a benefit requestor has a single name, USCIS considers the single name as the family name," and "USCIS may insert No Name Given as the given name."
- **Marriage and divorce.** A married person may keep their pre-marital name or use a different legal married name. That name "may not be the name as it appears on a marriage license or certificate." A divorce may also change a name.
- **Foreign name changes** are valid if the country had jurisdiction over the person and the change is valid under that country's law.
- **Pending update.** A July 12, 2024 policy alert says USCIS "is updating policy guidance ... to address how officers determine a benefit requestor's legal name." This area may change.

**Birth certificate vs. passport.** The I-765 instructions say "as shown on your birth certificate." Many applicants' birth certificates are in a non-Latin script, or are missing, or name the person differently from the passport. In practice the passport's Latin-script name is what links the person to their visa, I-94, and SEVIS records (see 1.5). The app should:
- treat the passport as the default source of the Latin spelling and the name split;
- show the user any difference between the birth certificate and the passport;
- record every other spelling under Other Names Used.

(USCIS does not say "use the passport spelling" for the I-765 in those words. This default is inferred from the sources in 1.5. **(unverified as an explicit USCIS rule)**)

**Spelling is locked once recorded (refugee and asylee cases).** For refugee adjustment, the Policy Manual says "aliens are not permitted to change the spelling of their names," including switching to an anglicized version. The reason given is to "preserve the continuity and integrity of immigration records." An officer may fix only a clear error. See [Policy Manual Vol. 7, Part L, Ch. 5, §D](https://www.uscis.gov/policy-manual/volume-7-part-l-chapter-5). The app should not "improve" a spelling already used in U.S. immigration records.

### 1.3 Single name / no given name: what each agency says

| Agency / system | What to do with a one-word name | Source |
|---|---|---|
| **USCIS (all benefits, so the I-765)** | The single name is the **family name**. USCIS "may insert No Name Given as the given name" in its own systems. | [USCIS Policy Manual Vol. 1, Pt. E, Ch. 5](https://www.uscis.gov/policy-manual/volume-1-part-e-chapter-5) |
| **I-765 instructions** | No specific instruction about one-word names. The general rule is "N/A" for items that do not apply. | [I-765 Instructions](https://www.uscis.gov/sites/default/files/document/forms/i-765instr.pdf) |
| **USCIS Form I-9 (employment verification)** | "Employees with only one name should enter it in the Last Name field and enter 'Unknown' in the First Name field." | [USCIS M-274 Handbook §3.0](https://www.uscis.gov/i-9-central/form-i-9-resources/handbook-for-employers-m-274/30-completing-section-1-employee-information-and-attestation) |
| **State Dept, visa application (DS-160)** | Enter the single name as **Surname**. If there is no given name, enter **"FNU"** (First Name Unknown) in Given Names. | [DS-160 FAQ](https://travel.state.gov/content/travel/en/us-visas/visa-information-resources/forms/ds-160-online-nonimmigrant-visa-application/ds-160-faqs.html). This page blocked automated download. The rule is taken from the search-index text of the page, so recheck it by hand. **(partially unverified)** |
| **State Dept, U.S. passports (8 FAM)** | "ICAO standards require that one-word names be printed in the last name field." A given name listed as NFN ("No First Name") or FNU is treated as a one-name case. | [8 FAM 403.1-3(D)](https://fam.state.gov/fam/08fam/08fam040301.html) |
| **DHS SEVP (SEVIS, students' I-20)** | The single name goes in Surname/Primary Name and "Leave the Given Name field empty." "FNU is not to be used in any of the name fields." Do not use "NLN." | [SEVIS Name Standards FAQ (2014)](https://studyinthestates.dhs.gov/sites/default/files/SEVIS%20Name%20Standards%20FAQ.pdf) |
| **CBP (I-94 lookup)** | The State Dept may have put the single name in the last-name field. To retrieve an I-94, try the name exactly as in the passport or visa machine-readable zone, "including the abbreviation FNU." | [NAFSA I-94 retrieval tips](https://www.nafsa.org/professional-resources/browse-by-interest/electronic-i-94-record-retrieval-tips), a secondary source. The CBP site itself is [i94.cbp.dhs.gov](https://i94.cbp.dhs.gov/). |
| **ICAO Doc 9303 (international passport standard)** | The issuing State picks the "primary identifier." It can be the entire name when the name "cannot be divided into two parts." In the MRZ, a name with only a primary identifier is followed by filler characters. | [ICAO Doc 9303 Part 3, §3.4 and §4.6](https://www.icao.int/sites/default/files/publications/DocSeries/9303_p3_cons_en.pdf) |

**What applies to the I-765:**
1. Put the single name in **Family Name (Last Name)**. This rule is confirmed by the USCIS Policy Manual.
2. For **Given Name**, USCIS gives no I-765-specific instruction. The options are:
   - leave it blank, or
   - write "N/A" under the general instruction.

   Do **not** invent "FNU", "LNU", or "Unknown" on the I-765. "Unknown" is an I-9 rule and "FNU" is a State Dept convention. **(The choice between blank and "N/A" is unverified. Flag it to the user.)**
3. If the person's visa, I-94, or EAD already shows "FNU" or "No Name Given", mention this to the user. Listing that version under Other Names Used is common practitioner advice. **(unverified from an official source)** It can also help later systems match the records.
4. The EAD card may then show "No Name Given" or similar as the given name. That is USCIS's own data entry, per the Policy Manual. Do not treat it as an error the user made.

### 1.4 Hyphens, apostrophes, accents/diacritics

| Topic | What the sources say |
|---|---|
| **Hyphens and apostrophes** | <ul><li>**USCIS I-9:** "Employees whose first or last name includes a hyphen or apostrophe should include it." Examples given: De La Cruz, O'Neill, Garcia Lopez, Smith-Johnson, Mary Jo, John-Paul, Tae Young, D'Shaun ([M-274 §3.0](https://www.uscis.gov/i-9-central/form-i-9-resources/handbook-for-employers-m-274/30-completing-section-1-employee-information-and-attestation)).</li><li>**ICAO MRZ:** a hyphen becomes a filler "<" and an apostrophe is dropped, so D'ARTAGNAN becomes DARTAGNAN ([ICAO 9303-3 §4.6](https://www.icao.int/sites/default/files/publications/DocSeries/9303_p3_cons_en.pdf)).</li><li>**SEVIS:** replaces hyphens with spaces ([SEVIS FAQ](https://studyinthestates.dhs.gov/sites/default/files/SEVIS%20Name%20Standards%20FAQ.pdf)).</li><li>**SSA:** the Numident "will not display hyphens or apostrophes" ([SSA POMS RM 10212.001](https://secure.ssa.gov/apps10/poms.nsf/lnx/0110212001)).</li><li>**I-765:** silent. **Default:** copy the passport's visual name (VIZ), keeping its hyphens and apostrophes **(unverified for the I-765)**.</li></ul> |
| **Accents/diacritics** (é, ñ, ü, ã, ơ, ...) | <ul><li>**ICAO:** the passport's printed page (VIZ) may show diacritics, but the MRZ must not. Countries transliterate national characters, for example Ä → "AE or A", Ö → "OE or O", Ü → "UE or UXX or U", Ñ → "N or NXX" ([ICAO 9303-3, §4.6 and §6.A](https://www.icao.int/sites/default/files/publications/DocSeries/9303_p3_cons_en.pdf)).</li><li>**State Dept (U.S. passport systems):** "Diacritical marks ... are not supported" ([8 FAM 403.1-3(C)(3)](https://fam.state.gov/fam/08fam/08fam040301.html)).</li><li>**SEVIS:** stop entering accents and enter the name "as reflected in the machine readable zone" (e.g., Wahlstrøm becomes WAHLSTROEM if that is the MRZ spelling) ([SEVIS FAQ](https://studyinthestates.dhs.gov/sites/default/files/SEVIS%20Name%20Standards%20FAQ.pdf)).</li><li>**I-765:** silent. **Default:** plain Latin letters with no diacritics. If the MRZ spelling differs (MUELLER vs MÜLLER/MULLER), ask the user which spelling their U.S. visa or I-94 shows, and use that one **(unverified)**.</li></ul> |
| **Upper/lower case** | ICAO recommends upper case in the passport. No USCIS rule requires upper case on the I-765. Normal capitalization is fine **(unverified)**. |

### 1.5 Consistency with passport / visa / I-94 / prior filings

- The I-765 asks for the passport number, the I-94 number, and evidence of identity, such as a passport or I-94 ([I-765 Instructions, Items 17–21 and Required Documentation](https://www.uscis.gov/sites/default/files/document/forms/i-765instr.pdf)). Name mismatches between these records are a common source of delays (unverified as a statistic).
- SEVP explains why the MRZ matters: "If the passport has an MRZ, the issuing country already converted the name into SEVIS acceptable characters." The MRZ "can usually be used as a good guide for determining which components of the name should be entered into which name fields" ([SEVIS FAQ](https://studyinthestates.dhs.gov/sites/default/files/SEVIS%20Name%20Standards%20FAQ.pdf)).
- In the MRZ, the part **before `<<`** is the primary identifier, usually the surname. The part **after `<<`** is the given name(s) ([ICAO 9303-3 §4.6](https://www.icao.int/sites/default/files/publications/DocSeries/9303_p3_cons_en.pdf)).
- **SSA follows DHS.** "A foreign-born person's legal name is the name shown on the presented immigration document" ([SSA POMS RM 10212.001](https://secure.ssa.gov/apps10/poms.nsf/lnx/0110212001)). Whatever name lands on the EAD will usually flow to the Social Security record and, through E-Verify, to employers. The I-765 notes E-Verify compares I-9 data "to data in SSA and DHS databases" ([I-765 Instructions](https://www.uscis.gov/sites/default/files/document/forms/i-765instr.pdf)).
- **Prior filings.** If the user has an earlier EAD, green-card application, or other USCIS notice, the safest suggestion is to match the name exactly as USCIS already recorded it. Put any differences under Other Names Used. A misspelled EAD is fixed through a "Replacement" filing (Part 1, 1.b) ([I-765 Instructions](https://www.uscis.gov/sites/default/files/document/forms/i-765instr.pdf)).

---

## 2. Naming conventions by culture

**Default mapping for every culture below.** Read the passport.
- The **surname field** (MRZ before `<<`) goes to **Family Name**.
- The **given-names field** (MRZ after `<<`) goes to **Given Name** and **Middle Name**, in the same order, with nothing dropped and nothing invented.

The culture-specific notes explain *why* a passport looks the way it does. They also show where users commonly go wrong.

**Open question: given vs. middle.** When a passport's given-names field holds several words, USCIS does not say whether everything goes in "Given Name" or only the first word, with the rest in "Middle Name". SEVP lets a two-part first name sit in Given Name ([SEVIS FAQ](https://studyinthestates.dhs.gov/sites/default/files/SEVIS%20Name%20Standards%20FAQ.pdf)). USCIS defines legal name as given + middle(s) + family ([Policy Manual](https://www.uscis.gov/policy-manual/volume-1-part-e-chapter-5)). **(unverified which split USCIS prefers.)** The app should:
- keep compound given names together (Abd al-Rahman, María José);
- otherwise suggest first word = Given and the rest = Middle;
- **match any prior USCIS record** first.

### 2.1 Arab naming

**Structure.** IFLA describes the elements of Arabic names ([IFLA, *Names of Persons: Arabic Names*, rev. 2018](https://repository.ifla.org/bitstreams/e41641d3-309d-4108-ada8-86cf282ae354/download)):

| Element | Meaning | Example forms |
|---|---|---|
| **Ism** | Personal/given name, often religious | Ahmad, ʿUmar, Muhammad. Compound: **ʿAbd + one of the names of God**, e.g., ʿAbd Allah, ʿAbd al-Qadir, ʿAbd al-Rahman |
| **Nasab** | Patronymic chain using *ibn/bin* ("son of") or *bint* ("daughter of") | ibn ʿUmar ibn al-Hasan |
| **Laqab** | Epithet or nickname, or an honorific like Nur al-Din | al-Siddiq |
| **Nisba** | Origin, tribe, residence, trade, usually ending in -i | al-Baghdadi, al-Tamimi, al-Hashimi |
| **Kunya** | "Father of" / "mother of" (*Abu / Umm* + a child's name). It may be honorific and need not show a real relationship. | Abu Bakr, Abu al-Hasan, Umm Karim |

**Modern usage.** Since about 1800 the classical structure "gradually broke down" and usage now differs by country ([IFLA](https://repository.ifla.org/bitstreams/e41641d3-309d-4108-ada8-86cf282ae354/download)):
- The nasab "by and large disappeared," except in Tunisia, Algeria, and Morocco, where it is "now preceded by the word *ben* and not *ibn*."
- The kunya survives mainly "as a form of courteous address" (e.g., in Iraq).
- The laqab and nisba are "the most consistently used name elements."
- A modern name is commonly ism + father's name (sometimes + grandfather's name), often ending in a laqab or nisba.

**How passports split it.** ICAO leaves the choice of primary identifier for Arabic names to the issuing State. It does "not attempt to define primary and secondary identifiers in Arabic names." Its appendix shows the same name encoded either with *BN ZKRYA ALRAZY* or with *ALRAZY* alone as the surname ([ICAO 9303-3, App. B, B.5.10](https://www.icao.int/sites/default/files/publications/DocSeries/9303_p3_cons_en.pdf)). So the passport, not cultural reasoning, decides the split.

**By country.** These are secondary sources; the passport is the authority.

| Region | Typical structure | Source |
|---|---|---|
| **Gulf (e.g., Saudi Arabia)** | Personal name + father's name + grandfather's name + family/tribal name. Many people use the family/tribal name as the surname, often written "AL-..." | [Cultural Atlas: Saudi Arabian naming](https://theculturalatlas.org/saudi-arabian-culture/saudi-arabian-culture-naming) |
| **Oman / Gulf "Al"** | The "Al" may appear on the passport's printed page but not in the MRZ. SEVP's rule: if the U.S. visa shows "Al", include it; otherwise follow the MRZ and leave "Al" out. If there is no space between "Al" and the name, enter it with no space. | [SEVIS FAQ](https://studyinthestates.dhs.gov/sites/default/files/SEVIS%20Name%20Standards%20FAQ.pdf) |
| **Egypt** | Personal name + father's name + grandfather's name. Fixed family names are "becoming more common" and often start with "El-". | [Cultural Atlas: Egyptian naming](https://theculturalatlas.org/egyptian-culture/egyptian-culture-naming) |
| **Levant (Syria, Lebanon, Jordan, Palestine)** | Fixed hereditary family names are widespread **(unverified; no source checked)**. | — |
| **Maghreb (Morocco, Algeria, Tunisia)** | The *ben* form of the nasab survives, often fixed into the family name. | [IFLA](https://repository.ifla.org/bitstreams/e41641d3-309d-4108-ada8-86cf282ae354/download) ("ben" usage); the "fixed into family name" part is **(unverified)** |
| **Malaysia / Brunei (Muslim names)** | *bin / binti* + father's name, with no family name. SEVP: include "bin/binti" if it appears in the MRZ; otherwise only in a preferred-name field. | [SEVIS FAQ](https://studyinthestates.dhs.gov/sites/default/files/SEVIS%20Name%20Standards%20FAQ.pdf); [W3C, Personal names around the world](https://www.w3.org/International/questions/qa-personal-names) |

**Fictional examples**

| Name as the person says it | Possible passport (MRZ) | Suggested I-765 mapping | Notes |
|---|---|---|---|
| Yusuf Khalid Ibrahim Al-Harbi (Saudi-style: self, father, grandfather, family) | `AL<HARBI<<YUSUF<KHALID<IBRAHIM` | Family: **Al-Harbi** (or "Al Harbi", as on the visa). Given: **Yusuf**. Middle: **Khalid Ibrahim** | Khalid and Ibrahim are the father's and grandfather's names. They are not middle names in the Western sense, but they are part of the legal name. Ask before dropping them. |
| Mona Samir Fathy (Egyptian-style: self, father, grandfather; no family name) | `FATHY<<MONA<SAMIR` | Family: **Fathy**. Given: **Mona**. Middle: **Samir** | "Fathy" is her **grandfather's** name. Her brother has the same "surname", but her children will not. Do not "correct" it. |
| Abd al-Rahman Omar Haddad | `HADDAD<<ABDALRAHMAN<OMAR` or `HADDAD<<ABD<ALRAHMAN<OMAR` | Family: **Haddad**. Given: **Abd al-Rahman** (spelled as on the passport). Middle: **Omar** | **Never** put "Abd" in Given and "al-Rahman" in Middle. Even when the MRZ separates the parts with `<`, they form one ism. |
| Karim Ben Salah (Tunisian-style) | `BEN<SALAH<<KARIM` | Family: **Ben Salah**. Given: **Karim** | "Ben" is part of the surname here. Do not drop it, and do not treat "Salah" as the father's name. |

**Common mistakes**
- Splitting ʿAbd compounds. The IFLA table lists ʿAbd + divine name as a single *compound ism*. A SEVP example shows an MRZ `JORABDEL<<RAHMAN...` rendered as surname **"Abdel Rahman"** kept together ([IFLA](https://repository.ifla.org/bitstreams/e41641d3-309d-4108-ada8-86cf282ae354/download); [SEVIS FAQ](https://studyinthestates.dhs.gov/sites/default/files/SEVIS%20Name%20Standards%20FAQ.pdf)).
- Treating the father's name as a middle name and then dropping it, or treating it as the family name when the passport says otherwise.
- Dropping or adding "al-/el-/Al" so the name no longer matches the passport or visa.
- Putting a kunya (Abu X / Umm X) on the form as a legal name. A kunya is usually a courtesy name, so it belongs, if anywhere, in Other Names Used (e.g., as a nickname) **(unverified)**.
- Spelling the ism differently from the passport (Mohammed vs. Muhammad; see Section 3).

**Genuinely ambiguous**
- Whether an "al-" word is a family name, a tribal name, or a nisba.
- Whether the last word is a family name or a grandfather's name.
- How to split the passport's given-names field between Given and Middle.
- Whether a "bin/bint" chain belongs in Family Name.

**Questions to ask the user**
1. "What does the *Surname* line of your passport say exactly? Or: what letters come before the `<<` in the bottom two lines?"
2. "Is [word] your own name, your father's name, your grandfather's name, or a family/tribe name?" (This explains the field. It is not meant to change it.)
3. "Your passport writes [Abd al-Rahman] as [one word / two words]. Is this one name for you?" Confirm it stays together.
4. "Have you used any other spellings (visa, I-94, diplomas, a previous U.S. application)?" These go to Other Names Used.

### 2.2 Spanish / Latin American (and Portuguese / Brazilian)

**Structure.**
- One or more given names, then the father's first surname (paternal), then the mother's first surname (maternal). Example: Hector GONZÁLEZ LÓPEZ.
- In daily life the paternal surname is often used alone ([Cultural Atlas: Mexican naming](https://theculturalatlas.org/mexican-culture/mexican-culture-naming); [W3C](https://www.w3.org/International/questions/qa-personal-names)).
- Linking particles: *de*, *de la*, *del*. Some (especially older, Spanish) records join the surnames with *y* ("García y López") **(unverified; no official source checked)**.
- **Compound given names.** Examples: María José, José María, Juan Pablo. The second element may not match the person's gender, and it should not be used on its own ([Cultural Atlas: Mexican naming](https://theculturalatlas.org/mexican-culture/mexican-culture-naming)).
- **Married women.** A woman may add "de" + her husband's paternal surname, or replace her maternal surname with it. Many keep their original surnames ([Cultural Atlas: Mexican naming](https://theculturalatlas.org/mexican-culture/mexican-culture-naming)). Whether "de [husband]" is a *legal* name depends on the country's civil registry and the passport **(unverified per country)**.
- **Portuguese / Brazilian.** The order is usually **maternal + paternal** (the reverse of Spanish), sometimes with three or four family names. "This order may change" ([W3C](https://www.w3.org/International/questions/qa-personal-names)). Suffixes such as Filho, Júnior, and Neto exist, and whether they count as part of the surname is **(unverified)**.

**USCIS guidance.** "Employees with two last names (family names) must include both names in the Last Name field," e.g., "Garcia Lopez", "De La Cruz" ([USCIS M-274 §3.0](https://www.uscis.gov/i-9-central/form-i-9-resources/handbook-for-employers-m-274/30-completing-section-1-employee-information-and-attestation)). This is the I-9 rule, but it is USCIS's own published practice and consistent with the I-765.

**Fictional examples**

| Person | Suggested I-765 mapping |
|---|---|
| María José Ramírez Ortega (Mexico) | Family: **Ramírez Ortega** (or "Ramirez Ortega", as on the passport). Given: **María José**. Middle: (blank/N/A) |
| Lucía Fernández de la Peña (Spain) | Family: **Fernández de la Peña**. Given: **Lucía** |
| Ana Paula Souza Carvalho (Brazil: maternal Souza, paternal Carvalho) | Family: **Souza Carvalho** (as on the passport). Given: **Ana Paula**. **Not** "Paula" as middle name, and **not** Family "Carvalho" alone unless that is what the passport shows |
| Carmen Ruiz Delgado de Torres (married, Mexico) | Family: as on her passport. "Ruiz Delgado" may go to Other Names Used if she used it, and vice versa |

**Common mistakes**
- Putting the maternal surname in Middle Name. The U.S. system then drops it, and records split ("Ramírez" vs. "Ramírez Ortega").
- Splitting a compound given name into Given + Middle ("María" / "José").
- Hyphenating surnames that are not hyphenated on the passport, or removing a hyphen that is there.
- For Brazilians, assuming the *last* surname is the "mother's" surname.

**Ambiguous**
- Whether the passport or the U.S. visa shows both surnames.
- Whether the married "de X" form is legal.
- Whether the second given name is part of a compound given name or a true middle name.

**Questions**
1. "Your passport surname is [X Y]. Do you use both surnames officially?" (Default: both go in Family Name.)
2. "Is [María José] one first name for you, or a first name and a middle name?"
3. "Have you used only one surname anywhere (U.S. visa, school, work)?" If so, add it under Other Names Used.
4. (If married) "Does your passport show your married name? Which name did you use on earlier U.S. applications?"

### 2.3 East Asian (Chinese, Korean, Japanese, Vietnamese)

**Shared trap.** The family name comes **first** in the native order ([W3C](https://www.w3.org/International/questions/qa-personal-names)). Passports put it in the surname field, so the mapping is usually easy *if the app reads the passport*. Errors happen when the user types their name in native order and the app assumes it is Western order.

| Culture | Native order and structure | Romanization | Source |
|---|---|---|---|
| **Chinese** | Family name (usually one character) + given name (one or two characters). Siblings may share a **generation character**. Many people adopt an English name. | The PRC uses **Hanyu Pinyin**. The same surname may appear as Liu / Liou / Lau / Liew, and Wang is often Wong in Cantonese. Two-syllable given names may be joined, hyphenated, or spaced. Taiwan passports have historically allowed other systems (e.g., Wade-Giles) **(unverified)**. | [Cultural Atlas: Chinese naming](https://theculturalatlas.org/chinese-culture/chinese-culture-naming); [W3C](https://www.w3.org/International/questions/qa-personal-names) |
| **Korean** | Family name (usually one syllable) + given name (usually two syllables, one often a **generation syllable**). Women do not change legal names at marriage. | The **Revised Romanization** is most common, but spellings vary (Lee / Rhee / Yi / Li). Given name may be written "Minsu", "Min-su", or "Min Su". | [Cultural Atlas: South Korean naming](https://theculturalatlas.org/south-korean-culture/south-korean-culture-naming) |
| **Japanese** | Family name + given name. Women commonly take the husband's surname on marriage **(unverified; no source checked)**. | Passports use a form of **Hepburn** romanization. Long vowels are often not marked ("Ōno" may be ONO, or OHNO if authorized). Different kanji can share one romanization. | [W3C](https://www.w3.org/International/questions/qa-personal-names); Hepburn detail **(unverified; secondary sources only)** |
| **Vietnamese** | Family name + middle name + given name, e.g., NGUYỄN Văn Nam. *Văn* typically marks men and *Thị* marks women. Some families use middle names for generation. People are addressed by the **given name**. | Diacritics (ễ, ơ, ư) are dropped in the MRZ. | [Cultural Atlas: Vietnamese naming](https://theculturalatlas.org/vietnamese-culture/vietnamese-culture-naming); [USCIS Policy Manual](https://www.uscis.gov/policy-manual/volume-1-part-e-chapter-5) |

**USCIS-confirmed example.** A Vietnamese document reading Nguyen [Family] Van [Middle] Nam [Given] has the legal name **Nam Van Nguyen**. On the I-765: Family **Nguyen**, Given **Nam**, Middle **Van** ([USCIS Policy Manual Vol. 1, Pt. E, Ch. 5](https://www.uscis.gov/policy-manual/volume-1-part-e-chapter-5)).

**Fictional examples**

| Person | I-765 mapping |
|---|---|
| Chen Xiaoyu ("Lily"), PRC passport `CHEN<<XIAOYU` | Family: **Chen**. Given: **Xiaoyu**. Middle: blank. "Lily Chen" goes to **Other Names Used** if she has used it. |
| Park Ji-hoon, passport `PARK<<JIHOON` | Family: **Park**. Given: **Jihoon** (exactly as on the passport; do not add a hyphen). |
| Tanaka Haruto, passport `TANAKA<<HARUTO` | Family: **Tanaka**. Given: **Haruto**. |
| Trần Thị Mai Anh, passport `TRAN<<THI<MAI<ANH` | Family: **Tran**. Given: **Thi Mai Anh** or Given **Mai Anh** + Middle **Thi**. **Ambiguous**: match the passport order and any prior U.S. record. Never drop "Thi" without asking. |

**Common mistakes**
- Swapping family and given names. For example, the user types "Chen Xiaoyu" and the app puts Chen in Given.
- Splitting a two-syllable Korean or Chinese given name into Given + Middle ("Ji" / "Hoon").
- Treating an adopted English name as the legal name. It belongs in Other Names Used unless it is on the passport.
- Re-romanizing a name, e.g., "fixing" the passport's spelling to pinyin or Revised Romanization.
- Dropping the Vietnamese middle name.

**Ambiguous**
- How a Vietnamese passport's given-names field should split between Given and Middle.
- Whether an English name was ever legal, e.g., in Hong Kong ID records **(unverified)**.
- Which romanization appears in older documents.

**Questions**
1. "Which part of your name is your family name?" Confirm against the passport surname line.
2. "Is your given name one unit (e.g., Jihoon/Xiaoyu)?" If yes, keep it in Given only.
3. "Do you use an English name? Has it ever appeared on an official document?"
4. (Vietnamese) "Your passport shows [Thi / Van]. Should it be your middle name, or part of your given name, as on your previous U.S. papers?"

### 2.4 Single-name (mononymous) people

**Where it is common**
- **Indonesia.** Surnames are not legally recognized and most Indonesians have none. One-word names are especially common among Javanese people, and the whole name is recorded on IDs and passports ([Cultural Atlas: Indonesian naming](https://theculturalatlas.org/indonesian-culture/indonesian-culture-naming); [W3C](https://www.w3.org/International/questions/qa-personal-names)).
- **Afghanistan.** Traditionally one personal name, often a compound such as "Ahmad Khan", with no surname. Surnames, often tribal or place-based, are more common in urban and educated families ([Cultural Atlas: Afghan naming](https://theculturalatlas.org/afghan-culture/afghan-culture-naming)).
- **Myanmar (Burma).** No surname system. Honorifics such as U, Daw, Ko, and Ma are not part of the name ([Cultural Atlas: Burmese naming](https://theculturalatlas.org/myanmar-burmese-culture/burmese-myanmar-culture-naming), seen via search snippet only **(partially unverified)**).
- **Parts of South India and Malaysia.** Many people have a given name only, with no patronym ([W3C](https://www.w3.org/International/questions/qa-personal-names)).

**In passports.** The whole name is the primary identifier ([ICAO 9303-3 §3.4](https://www.icao.int/sites/default/files/publications/DocSeries/9303_p3_cons_en.pdf)). It is usually printed in the surname field with an empty given-name field. On U.S. visas it often appears as Surname = NAME, Given = **FNU** (see the DS-160 rule in 1.3).

**I-765 mapping.** Family Name = the single name. Given Name = blank or "N/A" (see 1.3). Never move part of a compound single name into Given, for example "Ahmad" from "Ahmad Khan", unless the passport does that.

**Fictional examples**
- **Sutrisno** (Indonesia): Family **Sutrisno**; Given blank/N/A. If the U.S. visa shows `FNU SUTRISNO`, suggest listing that version under Other Names Used **(unverified practice)**.
- **Daw Hnin Wai** (Myanmar; "Daw" is an honorific): passport `HNIN<WAI<<` or similar. Family/Given exactly as on the passport. **Remove "Daw"** unless the passport includes it.

**Common mistakes**
- Repeating the name in both fields ("Sutrisno Sutrisno").
- Inventing "FNU", "LNU", or "Unknown" on the I-765.
- Treating an honorific as a given name.
- Inventing a surname from the father's name. A practitioner source suggests that people who do not yet have a passport *may* adopt a traditional father's/village/caste name as a surname ([CitizenPath](https://citizenpath.com/faq/fnu-first-name-unknown/)). That is a legal name decision for the user, not the app.

**Questions**
1. "Does your passport show anything in the given-name field?"
2. "Does your U.S. visa or I-94 show 'FNU' or a different split?"
3. "Is any word in your name a title or honorific (e.g., U, Daw, Haji)?"

### 2.5 Patronymic systems (brief)

| System | Structure | Mapping note | Source |
|---|---|---|---|
| **Russian / East Slavic** (*otchestvo*) | First name + patronymic (from the father's name, -ovich/-evich for men, -ovna/-evna for women) + surname. Surnames are gendered (‑ov / ‑ova). | On **international** Russian passports the patronymic "will only appear as Cyrillic text," so it usually has no Latin form in the passport. US forms have no patronymic field. Practice varies between leaving it out and putting it in Middle Name **(unverified which USCIS prefers)**. Do not invent a Latin patronymic the passport lacks. | [GOV.UK HMPO Russia Knowledge Base profile](https://www.gov.uk/government/publications/russia-knowledge-base-profile/russia-knowledge-base-profile); [W3C](https://www.w3.org/International/questions/qa-personal-names) |
| **Icelandic** | Given name + patronymic (or matronymic) ending -son / -dóttir (and -bur since 2019). It is not a family name: a father and daughter have different "surnames". | The patronymic goes in **Family Name** as on the passport. Never "correct" family members to match. | [Iceland Personal Names Act No. 45/1996](https://www.government.is/publications/legislation/act/2018-01-08-Personal-Names-Act-No.-45-of-17th-May-1996); [W3C](https://www.w3.org/International/questions/qa-personal-names) |
| **Ethiopian / Eritrean** | Personal name + father's personal name, often + grandfather's name. There is no surname. Women do not change names at marriage. | The passport's surname field usually holds the father's or grandfather's name **(unverified: depends on the passport)**. Family members will have different "surnames". | [Cultural Atlas: Ethiopian naming](https://theculturalatlas.org/ethiopian-culture/ethiopian-culture-naming) (confirms name + father's name; the grandfather part is **unverified**) |

**Fictional example.** Selam Tesfaye Gebre (Ethiopian), passport `GEBRE<<SELAM<TESFAYE`. Family **Gebre** (grandfather's name), Given **Selam**, Middle **Tesfaye** (father's name). Explain this to the user, and do not swap the parts.

### 2.6 South Asian naming (brief)

- **Structure varies by region and religion.** Northern India often follows given name + surname. In the south, surnames are a fairly recent convention and may be adopted only when people migrate or travel ([Cultural Atlas: Indian naming](https://theculturalatlas.org/indian-culture/indian-culture-naming)).
- **Where surnames come from.** A surname may reflect caste, community, family, or **village of origin**. Some people drop a caste name. The father's initial is sometimes placed before the given name ("N. Kumar") ([Cultural Atlas](https://theculturalatlas.org/indian-culture/indian-culture-naming)).
- **Regional patterns.** In Kerala the pattern can be family name + father's name + given name. In Rajasthan the name can include a caste name ([W3C](https://www.w3.org/International/questions/qa-personal-names)).
- **Sikh names.** Sikhs may use **Singh** (men) or **Kaur** (women) as a surname or as part of the name ([Cultural Atlas](https://theculturalatlas.org/indian-culture/indian-culture-naming)).
- **Single-name passports.** Some Indian passports have an empty surname field. The FNU problem then applies (see 2.4) ([CitizenPath](https://citizenpath.com/faq/fnu-first-name-unknown/), secondary).

**Fictional examples**
- **R. Lakshmi** (Tamil-style, initial = father's name Raman). Passport `LAKSHMI<<` (single name) or `RAMAN<<LAKSHMI`. Map exactly as the passport shows. Do not expand "R." into a surname the passport does not have.
- **Harpreet Kaur** (passport `KAUR<<HARPREET`): Family **Kaur**, Given **Harpreet**.

**Questions**
1. "Is [word] a family name, your father's name, a village name, or an initial?"
2. "Does your passport show a surname at all?"
3. "Have you used a different surname in the U.S. (school, work, SSN)?"

---

## 3. Spelling consistency and transliteration

**Why one person ends up with several spellings.** There is no single correct Latin spelling of a name written in Arabic, Cyrillic, Devanagari, Chinese, Korean, or another script. Countries, eras, and clerks use different systems:
- ICAO publishes recommended transliteration tables for Latin-based, Cyrillic, and Arabic characters. Each issuing State still applies its own choices ([ICAO 9303-3 §6](https://www.icao.int/sites/default/files/publications/DocSeries/9303_p3_cons_en.pdf)).
- Afghan names, for example, "are spelled as pronounced in local dialects," which produces Mohammad / Mohamed / Muhammad ([Cultural Atlas: Afghan naming](https://theculturalatlas.org/afghan-culture/afghan-culture-naming)).
- One Chinese surname can appear as Liu / Liou / Lau / Liew. One Korean surname can appear as Lee / Rhee / Yi / Li ([Cultural Atlas: Chinese](https://theculturalatlas.org/chinese-culture/chinese-culture-naming); [Korean](https://theculturalatlas.org/south-korean-culture/south-korean-culture-naming)).

So a diploma, an old passport, a new passport, a visa, and a marriage certificate can all spell the name differently.

**What U.S. agencies expect (confirmed)**
- **I-765.** Provide the full legal name, and list "all other names you have ever used." Submit evidence of other names, e.g., a birth certificate, marriage certificate, government ID, or passport identity page ([I-765 Instructions](https://www.uscis.gov/sites/default/files/document/forms/i-765instr.pdf)).
- **USCIS (refugee and asylee adjustment).** Spelling may not be changed or anglicized, "to preserve the continuity and integrity of immigration records" ([Policy Manual Vol. 7, Pt. L, Ch. 5](https://www.uscis.gov/policy-manual/volume-7-part-l-chapter-5)).
- **SEVP.** Use the passport MRZ as the spelling guide ([SEVIS FAQ](https://studyinthestates.dhs.gov/sites/default/files/SEVIS%20Name%20Standards%20FAQ.pdf)).
- **SSA.** Uses the name on the immigration document ([SSA POMS RM 10212.001](https://secure.ssa.gov/apps10/poms.nsf/lnx/0110212001)).

**What is NOT confirmed**
- No USCIS source found says, in so many words, "use the passport spelling on the I-765." That default is inferred from the sources above **(unverified as an explicit rule)**.
- No USCIS source found says that pure **spelling variants** (Mohamed vs. Mohammed) must be listed under "Other Names Used". The instruction says "all other names you have ever used, including aliases ... and nicknames." Listing variant spellings that appear on official documents is a widely recommended, low-risk practice **(unverified as an explicit USCIS requirement)**.

**App behavior**
1. Use the passport's Latin spelling for 1.a–1.c, unless the user has a prior USCIS record with a different spelling. In that case, show both and ask.
2. Collect every spelling that appears on documents the user will submit or has used with U.S. agencies (visa, I-94, old EAD, school records). Propose each as an Other Names Used entry. There are three slots, plus Part 6 for more.
3. Never "standardize" a spelling (e.g., turn Mohamed into Muhammad).

---

## 4. Other cultural mismatches with the I-765

Tags: **FIXED RULE** means deterministic code, always correct when the input is correct. **AI + CONFIRM** means it needs judgment and the user's confirmation.

### 4.1 Date order: FIXED RULE (with one AI + CONFIRM case)
- **Rule.** The I-765 requires **mm/dd/yyyy**: "type or print October 5, 1967, as 10/05/1967." This applies to date of birth (Item 16), date of last arrival (Item 22), and passport expiration (Item 21) ([I-765 Instructions](https://www.uscis.gov/sites/default/files/document/forms/i-765instr.pdf); [Form I-765](https://www.uscis.gov/sites/default/files/document/forms/i-765.pdf)).
- **Passports.** The passport's printed page uses the Gregorian calendar in day-month-year order, usually with a month abbreviation ("12 JUL 1942"). The MRZ uses **YYMMDD** ([ICAO 9303-3 §3.8, §4.8](https://www.icao.int/sites/default/files/publications/DocSeries/9303_p3_cons_en.pdf)). Converting from either is a FIXED RULE.
- **AI + CONFIRM case.** When the user types a date like "03/04/1990", both numbers are 12 or less, so the order is ambiguous. **Never guess.** Ask the user, or read the passport. (I-94 retrieval tips warn that month and day are often inverted for this reason ([NAFSA](https://www.nafsa.org/professional-resources/browse-by-interest/electronic-i-94-record-retrieval-tips)).)

### 4.2 Non-Gregorian calendars

The I-765 needs a Gregorian date. **Preferred rule:** take the date from the passport, which ICAO requires to be Gregorian ([ICAO 9303-3 §3.8](https://www.icao.int/sites/default/files/publications/DocSeries/9303_p3_cons_en.pdf)). Convert from a native-calendar document only when no Gregorian document exists, and then show the result for confirmation.

| Calendar | Conversion | Tag | Source |
|---|---|---|---|
| **Islamic Hijri (lunar)** | Not exactly reproducible. The Saudi Umm al-Qura calendar is computed, but month starts elsewhere depend on moon sighting. Arithmetic (tabular) and Umm al-Qura converters often differ by **one day**. | AI + CONFIRM | [Wesalna: Hijri–Gregorian conversion](https://wesalna.com/en/blog/hijri-gregorian-conversion) (secondary; **unverified** against official sources) |
| **Solar Hijri (Iran, Afghanistan)** | Deterministic for past dates using the official astronomical calendar (Nowruz at the vernal equinox). The common 33-year arithmetic shortcut can be **off by one day** in some years. | FIXED RULE if you use an official or astronomical table; otherwise confirm | [Solar Hijri calendar (Wikipedia)](https://en.wikipedia.org/wiki/Solar_Hijri_calendar); [Heydari-Malayeri, *A concise review of the Iranian calendar*](https://arxiv.org/pdf/astro-ph/0409620) |
| **Ethiopian** | Deterministic: 12 × 30-day months + Pagume (5 or 6 days). New Year (1 Meskerem) is Sept 11, or Sept 12 before a Gregorian leap year. The year is 7 or 8 years behind the Gregorian year. | FIXED RULE | [Ethiopian calendar (Wikipedia)](https://en.wikipedia.org/wiki/Ethiopian_calendar) (secondary) |
| **Thai Buddhist Era (BE)** | Year − 543 = Gregorian year (e.g., BE 2533 = 1990). **Exception:** before 1941 the Thai year began April 1, so Jan–Mar dates before 1941 use 542. Day and month are already Gregorian. | FIXED RULE | [Thai solar calendar (Wikipedia)](https://en.wikipedia.org/wiki/Thai_solar_calendar) (secondary) |
| **Japanese era (nengō)** | Exact with the full date. Reiwa *n* = 2018 + *n* (from May 1, 2019). Heisei *n* = 1988 + *n* (Jan 8, 1989 to Apr 30, 2019). Shōwa *n* = 1925 + *n*. Boundary years contain two eras (Jan 1–7, 1989 = Shōwa 64). Day and month are Gregorian. | FIXED RULE | [Japanese era name (Wikipedia)](https://en.wikipedia.org/wiki/Japanese_era_name) (secondary; official Cabinet source not checked) |
| **Nepali Bikram Sambat (BS)** | **No formula.** Month lengths (29–32 days) are set each year by Nepal's calendar authority, so conversion needs a lookup table. A rough offset is BS − 57 (mid-April to Dec 31) or BS − 56 (Jan 1 to mid-April). Tables may disagree for some years. | FIXED RULE with a verified table; otherwise AI + CONFIRM | [LazyTools: BS to AD guide](https://lazytools.io/blog/nepali-date-bs-ad-guide/) (secondary; **unverified** against official Nepali sources) |

### 4.3 Unknown or approximate birth dates (e.g., 01/01): AI + CONFIRM
- **I-765.** The instructions only say to enter the DOB in mm/dd/yyyy ([I-765 Instructions](https://www.uscis.gov/sites/default/files/document/forms/i-765instr.pdf)). The Policy Manual section on Date of Birth is "[Reserved]", so it has no guidance ([USCIS Policy Manual Vol. 1, Pt. E, Ch. 5](https://www.uscis.gov/policy-manual/volume-1-part-e-chapter-5)).
- **ICAO.** Passports may show unknown parts of a DOB with **X** in the printed page and **<** fillers in the MRZ ([ICAO 9303-3 §3.8, §4.8](https://www.icao.int/sites/default/files/publications/DocSeries/9303_p3_cons_en.pdf)).
- **January 1.** Many refugees from places without strong civil registration were assigned **January 1** by overseas officials ([Seattle Times, 2010](https://www.seattletimes.com/nation-world/many-refugees-celebrate-assigned-birthdays-on-jan-1/), secondary). USCIS refugee guidance says officers "may not accept an affidavit as proof of a changed name or erroneous date of birth" ([Policy Manual Vol. 7, Pt. L, Ch. 5](https://www.uscis.gov/policy-manual/volume-7-part-l-chapter-5)).
- **App rule.** Use **exactly** the DOB already on the passport, I-94, or prior USCIS record, even if the user knows it is not their "real" birthday. Never "correct" it on the I-765. If documents disagree, or the passport shows X's, stop and recommend a professional. What to write when a passport shows "XX" is **(unverified)**.

### 4.4 Place of birth when names changed: FIXED RULE for country; AI + CONFIRM for city
- **Country.** "Type or print the name of the country as it was named when you were born, even if the country's name has changed or the country no longer exists" ([I-765 Instructions, Item 15](https://www.uscis.gov/sites/default/files/document/forms/i-765instr.pdf)). Born in Kyiv in 1985: country **USSR** (Soviet Union). Born in Sarajevo in 1980: **Yugoslavia**. Born in Yangon in 1985: **Burma**.
  - Keeping it a FIXED RULE needs a historical table that maps (place, birth date) to the country name at the time. Disputed or partially recognized territories are AI + CONFIRM.
- **City, state/province.** The form asks for "City/Town/Village", "State/Province", and "Country of Birth" (Items 15.a–15.c) ([Form I-765](https://www.uscis.gov/sites/default/files/document/forms/i-765.pdf)). The instructions do **not** say whether a renamed city uses the old or new name (Bombay vs. Mumbai, Leningrad vs. St. Petersburg). **(unverified)** Suggest:
  - the spelling on the passport's place-of-birth line (or the birth certificate if the passport has none);
  - mention the other name to the user;
  - if there is no state/province, use "N/A" under the general rule.
- **Citizenship (Item 14) is different.** It asks for *current* citizenship, so use the current country name (e.g., Myanmar). If the person has no citizenship, write "stateless" and explain in Part 6 ([I-765 Instructions](https://www.uscis.gov/sites/default/files/document/forms/i-765instr.pdf)).

### 4.5 Height and weight: not on the I-765; FIXED RULE where asked
- **The current I-765 (08/21/25) does not ask for height, weight, eye color, or hair color.** The full form text was checked and has no such fields ([Form I-765](https://www.uscis.gov/sites/default/files/document/forms/i-765.pdf)). Biometrics are collected at the appointment ([I-765 Instructions](https://www.uscis.gov/sites/default/files/document/forms/i-765instr.pdf)).
- Other USCIS forms the app may support later do ask for them. For example, Form I-485 Part 8 has **Height: Feet, Inches** (drop-downs) and **Weight: Pounds** (three digit boxes) ([Form I-485](https://www.uscis.gov/sites/default/files/document/forms/i-485.pdf)).
- **Exact conversion factors.** 1 inch = 2.54 cm exactly, and 1 lb = 0.453 592 37 kg exactly ([NIST SP 811, App. B.8](https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors/nist-guide-si-appendix-b8)).
- **Algorithm.** USCIS publishes no rounding rule, so "nearest whole unit" is **(unverified)**.
  - `total_in = round(cm / 2.54)`, then `feet = total_in // 12` and `inches = total_in % 12`. Round the total first; never round feet and inches separately.
  - `lb = round(kg / 0.45359237)`.
- **Worked examples**

  | Height | Result | Weight | Result |
  |---|---|---|---|
  | 160 cm | 62.99 in, so 5 ft 3 in | 50 kg | 110.23, so 110 lb |
  | 170 cm | 66.93 in, so 5 ft 7 in | 65 kg | 143.30, so 143 lb |
  | 182.9 cm | 72.01 in, so 6 ft 0 in | 72.5 kg | 159.84, so 160 lb |
- Tag: **FIXED RULE**. Units the user is unsure of, such as "I think about 1.6", are AI + CONFIRM.

### 4.6 Addresses without house numbers or street names: AI + CONFIRM
- The I-765 asks only for **U.S.** addresses: mailing (5.a–5.f, with "In Care Of Name") and physical (7.a–7.e) ([Form I-765](https://www.uscis.gov/sites/default/files/document/forms/i-765.pdf)). It does not ask for foreign addresses.
- A U.S. mailing address is required. "You may list a valid U.S. residence, APO, or commercial address," or a PO Box. If mail goes to someone else, give an "In Care Of Name." Survivors in VAWA, T, or U cases may give a safe address ([I-765 Instructions](https://www.uscis.gov/sites/default/files/document/forms/i-765instr.pdf)). The form links to **USPS ZIP Code Lookup**.
- **Mismatch.** People from places without numbered streets may describe a location ("behind the mosque, blue gate"), or may not know the U.S. format (number + street + unit, city, two-letter state, ZIP). Suggested handling **(unverified)**:
  - validate the U.S. address against USPS;
  - put Apt/Ste/Flr in its own field;
  - for shelters or shared housing, suggest the "In Care Of" line;
  - never invent a number.

### 4.7 Phone numbers: FIXED RULE (formatting) / AI + CONFIRM (no U.S. number)
- Part 3 asks for the "daytime telephone number, mobile telephone number (if any), and email address (if any)" ([I-765 Instructions](https://www.uscis.gov/sites/default/files/document/forms/i-765instr.pdf)). The form does not say whether to include a country code.
- **Default (unverified):** a 10-digit U.S. number, without "+1" or a leading 0. If the user has only a foreign number, enter it with the country code and confirm.
- Common mistakes: entering a foreign number in its national format (e.g., a leading 0), or putting the "+" country code into a 10-digit box.

### 4.8 Sex: FIXED RULE (what the form allows), handled respectfully
- Item 10 offers **Male** or **Female** only: "Indicate whether you are male or female as provided on your birth certificate issued at the time of birth or issued closest to the time of birth or in secondary evidence you provided to USCIS" ([I-765 Instructions](https://www.uscis.gov/sites/default/files/document/forms/i-765instr.pdf)).
- The Policy Manual says "USCIS only recognizes the two biological sexes" and "Sex is not 'gender identity'." It also says USCIS "does not deny immigration benefits solely based on a failure to properly indicate the benefit requestor's sex." This followed an April 2, 2025 policy change. The earlier "X" option (April 2024) is no longer offered ([USCIS Policy Manual Vol. 1, Pt. E, Ch. 5](https://www.uscis.gov/policy-manual/volume-1-part-e-chapter-5)).
- **App behavior.**
  - State the rule plainly, without judgment.
  - Point to the birth certificate as the reference.
  - If the user's passport shows "X" or differs from the birth certificate, flag it and suggest a professional. This area is legally contested and changing.

### 4.9 Married, divorced, or changed names, and "Other Names Used": AI + CONFIRM
- Other Names Used must include "aliases, maiden name, and nicknames," with evidence ([I-765 Instructions](https://www.uscis.gov/sites/default/files/document/forms/i-765instr.pdf)).
- The legal married name may differ from the name on the marriage certificate. Foreign name changes count if they are valid where they happened ([USCIS Policy Manual](https://www.uscis.gov/policy-manual/volume-1-part-e-chapter-5)).
- **Cultural mismatches**
  - Many cultures do not change names at marriage: Arab, Korean, Chinese, Vietnamese, Ethiopian, and Burmese, among others (Cultural Atlas pages cited in Section 2).
  - Others add a name (Spanish "de X").
  - Some use the husband's name only socially. For example, "Mrs Nam" in Vietnamese practice is informal ([Cultural Atlas: Vietnamese](https://theculturalatlas.org/vietnamese-culture/vietnamese-culture-naming)).
  - Do not assume a woman's surname changed. Ask.
- Also propose as Other Names Used:
  - adopted English names ("Lily");
  - religious or baptismal names;
  - "FNU" variants from U.S. records;
  - earlier spellings;
  - names used before a legal change.

  The three slots fill fast, so use Part 6 for more.

### 4.10 Other I-765 items that trip people up
| Item | Issue | Rule / source | Tag |
|---|---|---|---|
| Marital status (Item 11) | Options are only Single / Married / Divorced / Widowed. "Separated", religious-only, customary, or polygamous marriages do not map cleanly. | Choose the status "on the date you file" ([I-765 Instructions](https://www.uscis.gov/sites/default/files/document/forms/i-765instr.pdf)). How to classify these unions is **(unverified)**, so recommend a professional. | AI + CONFIRM |
| A-Number (Item 8) | Some users confuse it with the USCIS Online Account Number or a receipt number. | The A-Number "begins with an 'A'". If none, "N/A". The OAN "is not the same as an A-Number" ([I-765 Instructions](https://www.uscis.gov/sites/default/files/document/forms/i-765instr.pdf)). | FIXED RULE (format check) |
| I-94 number (Item 17) | Users cannot find it, or retrieval fails because of the name or date format. | Get it from [cbp.gov/i94](https://i94.cbp.dhs.gov/). The number stays at 11 characters: 9 digits, a letter, then a digit ([CBP I-94 instructions](https://www.cbp.gov/travel/international-visitors/i-94-instructions)). | FIXED RULE (format) |
| Passport (Items 18–21) | Users skip it because the passport has expired. | Enter it "even if the passport or travel document is currently expired" ([I-765 Instructions](https://www.uscis.gov/sites/default/files/document/forms/i-765instr.pdf)). | FIXED RULE |
| Status at last arrival / current status (Items 24–25) | Users write the visa type only, or write it in their own words. | Write it like the examples: "B-2 visitor", "F-1 student", "parolee", "no status" ([I-765 Instructions](https://www.uscis.gov/sites/default/files/document/forms/i-765instr.pdf)). | AI + CONFIRM |
| Eligibility category (Item 27) | Users enter more than one category or the wrong format. | "Enter only one category number", formatted like "(c)(8)" or "(a)(3)" ([I-765 Instructions](https://www.uscis.gov/sites/default/files/document/forms/i-765instr.pdf)). | FIXED RULE (format); AI + CONFIRM (which category) |
| Blank vs. N/A vs. None | Leaving fields blank. | "N/A" if not applicable; "None" for a zero numeric answer ([I-765 Instructions](https://www.uscis.gov/sites/default/files/document/forms/i-765instr.pdf)). | FIXED RULE |
| Interpreter / preparer (Parts 3–5) | Helpers do not identify themselves. This also covers formly.ai's role. | Anyone who helped must complete and sign the preparer section, and an interpreter must complete Part 4 ([I-765 Instructions](https://www.uscis.gov/sites/default/files/document/forms/i-765instr.pdf)). Whether software counts as a "preparer" is **(unverified)**, so ask a professional. | AI + CONFIRM |
| Signature | A typed name is used as the signature. | "A stamped or typewritten name in place of a signature is not acceptable" ([I-765 Instructions](https://www.uscis.gov/sites/default/files/document/forms/i-765instr.pdf)). | FIXED RULE |
| Foreign-language evidence | Documents are attached without a translation. | A full English translation is required, with the translator's certification ([I-765 Instructions](https://www.uscis.gov/sites/default/files/document/forms/i-765instr.pdf)). | FIXED RULE (reminder) |
| Country names | Native-language or abbreviated names (e.g., "KSA", "Deutschland"). | Write the full English name **(unverified; no explicit rule)**. | FIXED RULE (lookup table) |
| Titles and honorifics | Dr., Haji, Sheikh, U/Daw entered as part of the name. | ICAO: titles should not be in the name fields unless the State treats them as legally part of the name. SEVP: leave titles out of the name fields ([ICAO 9303-3 §3.4](https://www.icao.int/sites/default/files/publications/DocSeries/9303_p3_cons_en.pdf); [SEVIS FAQ](https://studyinthestates.dhs.gov/sites/default/files/SEVIS%20Name%20Standards%20FAQ.pdf)). | AI + CONFIRM |
| Name order flipped in the passport itself | The user says the passport has family and given names reversed. | SEVP: match the MRZ unless the U.S. visa shows the corrected order. Serious problems may need a new passport ([SEVIS FAQ](https://studyinthestates.dhs.gov/sites/default/files/SEVIS%20Name%20Standards%20FAQ.pdf)). For the I-765, recommend a professional. | AI + CONFIRM |

---

## 5. Rules for the AI (paste into the prompt)

1. **Suggest, never decide.** Every field you fill is a *suggestion*. Give a one-sentence reason and the source, and wait for the user to confirm.
2. **The passport is the default source.** For the Latin spelling and the name split, use the passport's surname/given-name fields or MRZ (before `<<` = Family Name). Exception: if the user has a prior USCIS record (EAD, receipt notice, green-card application), suggest matching that and show any difference.
3. **Never invent a split.** If you cannot tell which part is the family name, show the options, explain each, and ask. Do not guess from "how names usually work".
4. **Never split compound names.** This includes ʿAbd/Abdul + divine name (Abd al-Rahman, Abdullah), Spanish/Portuguese compound given names (María José, Ana Paula), two-syllable Chinese/Korean given names, and Afghan compound names (Ahmad Khan). Keep them in one field, spelled exactly as on the passport.
5. **Do not treat a father's or grandfather's name, bin/bint/ben chain, al-/Al, or nisba as a surname, or as droppable, without asking.** Explain what the element is, then follow the passport.
6. **Keep both Spanish/Portuguese surnames in Family Name** unless the passport shows otherwise. Never move the second surname to Middle Name.
7. **Single name:** it goes in **Family Name**, per the USCIS Policy Manual. Leave Given Name blank or write "N/A", and tell the user USCIS does not state which. **Never write "FNU", "LNU", or "Unknown" on the I-765.** If a U.S. visa or I-94 shows "FNU", suggest listing that version under Other Names Used.
8. **Never change spelling.** Do not standardize, anglicize, re-romanize, or "correct" a name (Mohamed stays Mohamed). Put every other spelling the user has used on official documents in **Other Names Used**, and say that this practice is recommended, not a confirmed USCIS requirement.
9. **Drop titles and honorifics** (Dr., Haji, Sheikh, U, Daw, Abu/Umm courtesy names) from legal-name fields unless the passport includes them. Ask first.
10. **Dates:** output **mm/dd/yyyy**. Read dates from the passport (Gregorian). If a typed date has day and month both 12 or less, ask; never guess. Convert non-Gregorian dates only with a deterministic rule or table, show the result, and say when it could be off by a day (Hijri lunar; Nepali BS without a verified table).
11. **Never "fix" a date of birth** (including 01/01 or partly unknown dates). Use exactly what is on the passport or prior U.S. records. If they conflict, stop and recommend a professional.
12. **Place of birth:** the country *as named at birth* (USSR, Yugoslavia, Burma). Citizenship: the current country, or "stateless". Spell the city as on the passport, and mention any renamed form.
13. **Respect the form's fixed options.** Sex is Male/Female per the birth certificate. Marital status has four choices. Explain plainly and without judgment. If the user's situation does not fit, say so and suggest a professional.
14. **Use "N/A" for non-applicable items and "None" for zero answers.** Never leave a required item blank without telling the user.
15. **Say "I'm not sure, please check with an accredited representative or immigration attorney"** when:
    - documents conflict;
    - the passport order is wrong;
    - a date is unknown;
    - the marriage is religious-only or customary;
    - the user asks which eligibility category to use;
    - any rule above is marked unverified and the stakes are high.
16. **Never fabricate a source.** If this document does not cover a case, say so.

---

## Sources

**U.S. government: primary**
- USCIS, Form I-765 Instructions (edition 08/21/25): https://www.uscis.gov/sites/default/files/document/forms/i-765instr.pdf
- USCIS, Form I-765 (edition 08/21/25): https://www.uscis.gov/sites/default/files/document/forms/i-765.pdf
- USCIS, I-765 form page (accepted editions): https://www.uscis.gov/i-765
- USCIS Policy Manual, Vol. 1, Part E, Ch. 5, Verification of Identifying Information: https://www.uscis.gov/policy-manual/volume-1-part-e-chapter-5
- USCIS Policy Manual, Vol. 7, Part L, Ch. 5, Refugee Adjustment, Adjudication Procedures: https://www.uscis.gov/policy-manual/volume-7-part-l-chapter-5
- USCIS, Handbook for Employers M-274, §3.0, Completing Section 1: https://www.uscis.gov/i-9-central/form-i-9-resources/handbook-for-employers-m-274/30-completing-section-1-employee-information-and-attestation
- USCIS, Form I-485 (height/weight fields): https://www.uscis.gov/sites/default/files/document/forms/i-485.pdf
- U.S. Department of State, 8 FAM 403.1, Name Usage and Name Changes: https://fam.state.gov/fam/08fam/08fam040301.html
- U.S. Department of State, DS-160 FAQs (blocked automated download; rule taken from search-index text): https://travel.state.gov/content/travel/en/us-visas/visa-information-resources/forms/ds-160-online-nonimmigrant-visa-application/ds-160-faqs.html
- DHS SEVP, SEVIS Name Standards FAQ (Oct. 30, 2014): https://studyinthestates.dhs.gov/sites/default/files/SEVIS%20Name%20Standards%20FAQ.pdf
- CBP, I-94 website: https://i94.cbp.dhs.gov/
- CBP, I-94 instructions: https://www.cbp.gov/travel/international-visitors/i-94-instructions
- SSA, POMS RM 10212.001, Defining the Legal Name for an SSN: https://secure.ssa.gov/apps10/poms.nsf/lnx/0110212001
- NIST, SP 811 Appendix B.8, conversion factors: https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors/nist-guide-si-appendix-b8

**International and foreign government**
- ICAO Doc 9303, Machine Readable Travel Documents, Part 3, 8th ed. (2021): https://www.icao.int/sites/default/files/publications/DocSeries/9303_p3_cons_en.pdf
- UK HM Passport Office, Russia: Knowledge Base profile: https://www.gov.uk/government/publications/russia-knowledge-base-profile/russia-knowledge-base-profile
- Government of Iceland, Personal Names Act No. 45/1996: https://www.government.is/publications/legislation/act/2018-01-08-Personal-Names-Act-No.-45-of-17th-May-1996

**Reputable secondary (naming and calendars)**
- IFLA, *Names of Persons: Arabic Names* (rev. 2018): https://repository.ifla.org/bitstreams/e41641d3-309d-4108-ada8-86cf282ae354/download
- W3C Internationalization, *Personal names around the world*: https://www.w3.org/International/questions/qa-personal-names
- Cultural Atlas, Saudi Arabian naming: https://theculturalatlas.org/saudi-arabian-culture/saudi-arabian-culture-naming
- Cultural Atlas, Egyptian naming: https://theculturalatlas.org/egyptian-culture/egyptian-culture-naming
- Cultural Atlas, Mexican naming: https://theculturalatlas.org/mexican-culture/mexican-culture-naming
- Cultural Atlas, Chinese naming: https://theculturalatlas.org/chinese-culture/chinese-culture-naming
- Cultural Atlas, South Korean naming: https://theculturalatlas.org/south-korean-culture/south-korean-culture-naming
- Cultural Atlas, Vietnamese naming: https://theculturalatlas.org/vietnamese-culture/vietnamese-culture-naming
- Cultural Atlas, Indonesian naming: https://theculturalatlas.org/indonesian-culture/indonesian-culture-naming
- Cultural Atlas, Afghan naming: https://theculturalatlas.org/afghan-culture/afghan-culture-naming
- Cultural Atlas, Ethiopian naming: https://theculturalatlas.org/ethiopian-culture/ethiopian-culture-naming
- Cultural Atlas, Indian naming: https://theculturalatlas.org/indian-culture/indian-culture-naming
- Cultural Atlas, Burmese naming (search snippet only): https://theculturalatlas.org/myanmar-burmese-culture/burmese-myanmar-culture-naming
- NAFSA, Electronic I-94 Record Retrieval Tips: https://www.nafsa.org/professional-resources/browse-by-interest/electronic-i-94-record-retrieval-tips
- CitizenPath, FNU (First Name Unknown): https://citizenpath.com/faq/fnu-first-name-unknown/
- Seattle Times, "Many refugees celebrate assigned birthdays on Jan. 1": https://www.seattletimes.com/nation-world/many-refugees-celebrate-assigned-birthdays-on-jan-1/
- Wikipedia, Thai solar calendar: https://en.wikipedia.org/wiki/Thai_solar_calendar
- Wikipedia, Ethiopian calendar: https://en.wikipedia.org/wiki/Ethiopian_calendar
- Wikipedia, Solar Hijri calendar: https://en.wikipedia.org/wiki/Solar_Hijri_calendar
- Heydari-Malayeri, *A concise review of the Iranian calendar* (arXiv): https://arxiv.org/pdf/astro-ph/0409620
- Wikipedia, Japanese era name: https://en.wikipedia.org/wiki/Japanese_era_name
- Wesalna, Hijri–Gregorian conversion: https://wesalna.com/en/blog/hijri-gregorian-conversion
- LazyTools, Bikram Sambat to AD guide: https://lazytools.io/blog/nepali-date-bs-ad-guide/
