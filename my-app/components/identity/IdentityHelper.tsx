"use client";

import ProgressBar from "@/components/progress/ProgressBar";
import { useCallback, useEffect, useMemo, useState } from "react";
import { IconCopy, IconUserCheck, IconX } from "@tabler/icons-react";
import { track } from "@/lib/analytics";
import { convertDate, type CalendarId, type DateOrder } from "@/lib/date-convert";
import { IDENTITY_LABELS, type IdentityLabels } from "./identity-labels";
import styles from "./identity-helper.module.css";

type NameOption = {
  family: string;
  given: string;
  middle: string;
  explanation: string;
  basis: "passport" | "rule" | "suggestion";
};

type ConfirmedName = { family: string; given: string; middle: string; savedAt: string };

const STORAGE_KEY = "formly:confirmed-name";

function loadConfirmed(): ConfirmedName | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as ConfirmedName) : null;
  } catch {
    return null;
  }
}

function saveConfirmed(value: ConfirmedName | null) {
  try {
    if (value) localStorage.setItem(STORAGE_KEY, JSON.stringify(value));
    else localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* storage unavailable (private window) — keep it in memory only */
  }
}

/**
 * "Names & dates" helper: shows how a person's real name and dates map onto
 * U.S. form conventions. Suggestions only — it never fills the form.
 */
export default function IdentityHelper({
  language,
  dir,
}: {
  language: string;
  dir?: "rtl" | "ltr";
}) {
  const labels = IDENTITY_LABELS[language] ?? IDENTITY_LABELS.en;
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<"name" | "date">("name");

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <button type="button" className={styles.openBtn} onClick={() => {
          setOpen(true);
          track("identity_helper_opened", { language });
        }}>
        <IconUserCheck size={13} aria-hidden />
        {labels.open}
      </button>

      {open ? (
        <div className={styles.backdrop} onClick={() => setOpen(false)}>
          <div
            className={styles.dialog}
            role="dialog"
            aria-modal="true"
            aria-labelledby="identity-helper-title"
            dir={dir}
            onClick={(e) => e.stopPropagation()}
          >
            <div className={styles.header}>
              <div>
                <h2 id="identity-helper-title" className={styles.title}>
                  {labels.title}
                </h2>
                <p className={styles.subtitle}>{labels.subtitle}</p>
              </div>
              <button
                type="button"
                className={styles.iconBtn}
                onClick={() => setOpen(false)}
                aria-label={labels.close}
              >
                <IconX size={16} />
              </button>
            </div>

            <div className={styles.tabs} role="tablist">
              {(["name", "date"] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  role="tab"
                  aria-selected={tab === t}
                  className={`${styles.tab} ${tab === t ? styles.tabActive : ""}`}
                  onClick={() => setTab(t)}
                >
                  {t === "name" ? labels.tabName : labels.tabDate}
                </button>
              ))}
            </div>

            <div className={styles.body}>
              {tab === "name" ? (
                <NameTab labels={labels} language={language} />
              ) : (
                <DateTab labels={labels} />
              )}
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}

function CopyButton({ value, labels }: { value: string; labels: IdentityLabels }) {
  const [copied, setCopied] = useState(false);
  if (!value) return null;
  return (
    <button
      type="button"
      className={styles.copyBtn}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value);
          setCopied(true);
          setTimeout(() => setCopied(false), 1500);
        } catch {
          /* clipboard blocked */
        }
      }}
      aria-label={`${labels.copy} ${value}`}
    >
      <IconCopy size={12} aria-hidden />
      {copied ? labels.copied : labels.copy}
    </button>
  );
}

function NameRows({ name, labels }: { name: Omit<NameOption, "explanation" | "basis">; labels: IdentityLabels }) {
  return (
    <dl className={styles.nameRows}>
      {(
        [
          ["family", labels.family],
          ["given", labels.given],
          ["middle", labels.middle],
        ] as const
      ).map(([k, label]) => (
        <div key={k} className={styles.nameRow}>
          <dt>{label}</dt>
          <dd>
            {name[k] ? <span className={styles.nameValue}>{name[k]}</span> : <span className={styles.muted}>{labels.none}</span>}
            <CopyButton value={name[k]} labels={labels} />
          </dd>
        </div>
      ))}
    </dl>
  );
}

function NameTab({ labels, language }: { labels: IdentityLabels; language: string }) {
  const [fullName, setFullName] = useState("");
  const [tradition, setTradition] = useState<keyof IdentityLabels["traditions"]>("auto");
  const [passportSurname, setPassportSurname] = useState("");
  const [passportGiven, setPassportGiven] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<{
    options: NameOption[];
    checks: string[];
    otherNamesUsed: string[];
  } | null>(null);
  // NameTab only mounts after the modal opens on the client, so reading
  // localStorage in the initializer is hydration-safe.
  const [confirmed, setConfirmed] = useState<ConfirmedName | null>(loadConfirmed);

  const suggest = useCallback(async () => {
    if (!fullName.trim()) return;
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const res = await fetch("/api/name-mapping", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ fullName, tradition, passportSurname, passportGiven, language }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = (await res.json()) as NonNullable<typeof result>;
      setResult(data);
      track("name_suggested", {
        tradition,
        used_passport: !!(passportSurname.trim() || passportGiven.trim()),
        options: data.options?.length ?? 0,
      });
    } catch {
      track("name_suggested", { tradition, failed: true });
      setError(labels.error);
    } finally {
      setLoading(false);
    }
  }, [fullName, tradition, passportSurname, passportGiven, language, labels.error]);

  const choose = (o: NameOption) => {
    const value = { family: o.family, given: o.given, middle: o.middle, savedAt: new Date().toISOString() };
    saveConfirmed(value);
    setConfirmed(value);
    track("name_confirmed", { basis: o.basis, has_middle: !!o.middle });
  };

  return (
    <div className={styles.stack}>
      {confirmed ? (
        <section className={styles.confirmed}>
          <p className={styles.sectionTitle}>{labels.confirmedTitle}</p>
          <p className={styles.small}>{labels.confirmedBody}</p>
          <NameRows name={confirmed} labels={labels} />
          <button
            type="button"
            className={styles.linkBtn}
            onClick={() => {
              saveConfirmed(null);
              setConfirmed(null);
            }}
          >
            {labels.remove}
          </button>
        </section>
      ) : null}

      <label className={styles.field}>
        <span>{labels.fullNameLabel}</span>
        <input
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          placeholder={labels.fullNamePlaceholder}
          autoComplete="off"
        />
      </label>
      <label className={styles.field}>
        <span>{labels.traditionLabel}</span>
        <select value={tradition} onChange={(e) => setTradition(e.target.value as typeof tradition)}>
          {Object.entries(labels.traditions).map(([k, v]) => (
            <option key={k} value={k}>
              {v}
            </option>
          ))}
        </select>
      </label>
      <div className={styles.twoCol}>
        <label className={styles.field}>
          <span>{labels.passportSurname}</span>
          <input value={passportSurname} onChange={(e) => setPassportSurname(e.target.value)} autoComplete="off" />
        </label>
        <label className={styles.field}>
          <span>{labels.passportGiven}</span>
          <input value={passportGiven} onChange={(e) => setPassportGiven(e.target.value)} autoComplete="off" />
        </label>
      </div>
      <p className={styles.small}>{labels.passportHint}</p>

      <button type="button" className={styles.primaryBtn} onClick={suggest} disabled={loading || !fullName.trim()}>
        {loading ? labels.suggesting : labels.suggest}
      </button>
      {loading ? (
        <ProgressBar
          label={labels.suggesting}
          estimateKey="name-suggest"
          defaultMs={4000}
          language={language}
          compact
        />
      ) : null}
      {error ? <p className={styles.error}>{error}</p> : null}

      {result ? (
        <div className={styles.stack}>
          <p className={styles.small}>{labels.aiNote}</p>
          {result.options.map((o, i) => (
            <section key={i} className={styles.option}>
              <NameRows name={o} labels={labels} />
              <p className={styles.explanation}>{o.explanation}</p>
              <button type="button" className={styles.secondaryBtn} onClick={() => choose(o)}>
                {labels.useThis}
              </button>
            </section>
          ))}
          {result.checks.length > 0 ? (
            <section>
              <p className={styles.sectionTitle}>{labels.checkThese}</p>
              <ul className={styles.list}>
                {result.checks.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
            </section>
          ) : null}
          {result.otherNamesUsed.length > 0 ? (
            <section>
              <p className={styles.sectionTitle}>{labels.otherNames}</p>
              <ul className={styles.list}>
                {result.otherNamesUsed.map((n) => (
                  <li key={n}>{n}</li>
                ))}
              </ul>
            </section>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

function DateTab({ labels }: { labels: IdentityLabels }) {
  const [value, setValue] = useState("");
  const [calendar, setCalendar] = useState<CalendarId>("gregorian");
  const [order, setOrder] = useState<DateOrder | "auto">("auto");

  const result = useMemo(
    () => (value.trim() ? convertDate(value, { calendar, order: order === "auto" ? null : order }) : null),
    [value, calendar, order],
  );
  const showOrder = calendar === "gregorian";

  return (
    <div className={styles.stack}>
      <label className={styles.field}>
        <span>{labels.dateLabel}</span>
        <input
          value={value}
          onChange={(e) => setValue(e.target.value)}
          // Tracked once when the user leaves the field, not per keystroke.
          onBlur={() => {
            if (result)
              track("date_converted", {
                calendar,
                ok: result.ok,
                error: result.ok ? null : result.error,
              });
          }}
          placeholder={labels.datePlaceholder}
          inputMode="numeric"
          autoComplete="off"
        />
      </label>
      <label className={styles.field}>
        <span>{labels.calendarLabel}</span>
        <select value={calendar} onChange={(e) => setCalendar(e.target.value as CalendarId)}>
          {Object.entries(labels.calendars).map(([k, v]) => (
            <option key={k} value={k}>
              {v}
            </option>
          ))}
        </select>
      </label>
      {showOrder ? (
        <fieldset className={styles.radioRow}>
          <legend>{labels.orderLabel}</legend>
          {(
            [
              ["auto", labels.orderAuto],
              ["DMY", labels.orderDMY],
              ["MDY", labels.orderMDY],
            ] as const
          ).map(([k, v]) => (
            <label key={k}>
              <input type="radio" name="date-order" checked={order === k} onChange={() => setOrder(k)} />
              {v}
            </label>
          ))}
        </fieldset>
      ) : null}

      {result ? (
        result.ok ? (
          <section className={styles.option}>
            <p className={styles.sectionTitle}>{labels.writeThis}</p>
            <p className={styles.bigValue}>
              {result.usFormat} <CopyButton value={result.usFormat} labels={labels} />
            </p>
            {result.note ? <p className={styles.small}>{result.note}</p> : null}
          </section>
        ) : (
          <p className={result.error === "ambiguous" ? styles.warn : styles.error}>{result.message}</p>
        )
      ) : null}
      <p className={styles.small}>{labels.dateRuleNote}</p>
    </div>
  );
}
