"use client";

import { useEffect, useState } from "react";
import styles from "./progress-bar.module.css";

/**
 * A progress bar with a time-left estimate.
 *
 * Most waits here (AI extraction, chat answers) have no real progress signal,
 * so the bar is driven by how long the same step took on this device the last
 * few times (median of the last 5, kept in localStorage under `estimateKey`),
 * falling back to `defaultMs`. When a real fraction is known (upload bytes,
 * PDF download) pass it as `value`; the bar shows whichever is further along.
 *
 * The bar never moves backwards and never reaches 100% on its own — past the
 * estimate it creeps toward 99% and says it's taking longer than usual.
 * Durations are recorded when the component unmounts (the wait is over).
 */

type Lang = "en" | "es" | "fr" | "zh" | "ar";

const TEXT: Record<Lang, {
  seconds: (n: number) => string;
  minutes: (n: number) => string;
  almost: string;
  longer: string;
}> = {
  en: {
    seconds: (n) => `About ${n} second${n === 1 ? "" : "s"} left`,
    minutes: (n) => `About ${n} minute${n === 1 ? "" : "s"} left`,
    almost: "Almost done…",
    longer: "Taking a bit longer than usual…",
  },
  es: {
    seconds: (n) => `Faltan unos ${n} segundo${n === 1 ? "" : "s"}`,
    minutes: (n) => `Faltan unos ${n} minuto${n === 1 ? "" : "s"}`,
    almost: "Casi listo…",
    longer: "Está tardando un poco más de lo normal…",
  },
  fr: {
    seconds: (n) => `Environ ${n} seconde${n === 1 ? "" : "s"} restante${n === 1 ? "" : "s"}`,
    minutes: (n) => `Environ ${n} minute${n === 1 ? "" : "s"} restante${n === 1 ? "" : "s"}`,
    almost: "Presque terminé…",
    longer: "Un peu plus long que d’habitude…",
  },
  zh: {
    seconds: (n) => `大约还需 ${n} 秒`,
    minutes: (n) => `大约还需 ${n} 分钟`,
    almost: "快好了…",
    longer: "比平时稍慢一些…",
  },
  ar: {
    seconds: (n) => `يتبقى حوالي ${n} ثانية`,
    minutes: (n) => `يتبقى حوالي ${n} دقيقة`,
    almost: "على وشك الانتهاء…",
    longer: "يستغرق وقتًا أطول قليلًا من المعتاد…",
  },
};

const STORAGE_PREFIX = "formly:duration:";
const HISTORY = 5;

function readEstimate(key: string, fallback: number): number {
  try {
    const raw = localStorage.getItem(STORAGE_PREFIX + key);
    const list = raw ? (JSON.parse(raw) as unknown) : null;
    if (!Array.isArray(list) || list.length === 0) return fallback;
    const nums = list.filter((n): n is number => typeof n === "number" && n > 0).sort((a, b) => a - b);
    if (nums.length === 0) return fallback;
    return nums[Math.floor(nums.length / 2)];
  } catch {
    return fallback;
  }
}

function recordDuration(key: string, ms: number) {
  try {
    const raw = localStorage.getItem(STORAGE_PREFIX + key);
    const list = raw ? (JSON.parse(raw) as unknown) : [];
    const prev = Array.isArray(list) ? list.filter((n) => typeof n === "number") : [];
    localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify([...prev, Math.round(ms)].slice(-HISTORY)));
  } catch {
    /* storage unavailable — estimates just use the default */
  }
}

type Props = {
  /** What is happening, e.g. "Uploading your file". */
  label: string;
  /** Key for remembering how long this step usually takes on this device. */
  estimateKey: string;
  /** Estimate to use before there's any history. */
  defaultMs: number;
  /** Real progress 0–1 when known (bytes uploaded, PDF downloaded). */
  value?: number | null;
  language?: string;
  compact?: boolean;
  className?: string;
};

export default function ProgressBar({
  label,
  estimateKey,
  defaultMs,
  value,
  language = "en",
  compact = false,
  className,
}: Props) {
  const text = TEXT[(language in TEXT ? language : "en") as Lang];
  // elapsed + estimate are only touched inside the effect / interval, never
  // during render, so SSR and the first client render agree (0%).
  const [clock, setClock] = useState({ elapsed: 0, estimate: defaultMs });

  useEffect(() => {
    const start = performance.now();
    const estimate = readEstimate(estimateKey, defaultMs);
    const id = window.setInterval(() => {
      setClock({ elapsed: performance.now() - start, estimate });
    }, 200);
    return () => {
      window.clearInterval(id);
      const took = performance.now() - start;
      // Ignore instant results (cache hits) and runaway waits.
      if (took > 250 && took < 10 * 60_000) recordDuration(estimateKey, took);
    };
  }, [estimateKey, defaultMs]);

  const { elapsed } = clock;
  const estimate = Math.max(clock.estimate, 500);
  // Linear to 90% at the estimate, then slowly toward 99%. Both this and the
  // real fraction only grow, so their max never moves backwards.
  const timeFraction =
    elapsed <= estimate
      ? 0.9 * (elapsed / estimate)
      : 0.9 + 0.09 * (1 - Math.exp(-(elapsed - estimate) / estimate));
  const real = typeof value === "number" && Number.isFinite(value) ? Math.min(Math.max(value, 0), 1) * 0.95 : 0;
  const fraction = Math.max(timeFraction, real);

  // Time left: from real progress when we have it, otherwise from the estimate.
  let remainingMs: number;
  if (real > 0.05 && real > timeFraction) {
    remainingMs = (elapsed / real) * (1 - real);
  } else {
    remainingMs = estimate - elapsed;
  }
  const overdue = remainingMs <= 0 && elapsed > estimate;

  let eta: string;
  if (elapsed < 300) eta = " ";
  else if (overdue) eta = text.longer;
  else if (remainingMs < 1000 && fraction > 0.6) eta = text.almost;
  else if (remainingMs < 60_000) eta = text.seconds(Math.max(1, Math.ceil(remainingMs / 1000)));
  else eta = text.minutes(Math.ceil(remainingMs / 60_000));

  const pct = Math.round(fraction * 100);

  return (
    <div
      className={[styles.wrap, compact ? styles.compact : "", overdue ? styles.overdue : "", className ?? ""].join(" ")}
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={pct}
      aria-valuetext={[label, eta.trim()].filter(Boolean).join(" ")}
    >
      <div className={styles.labels}>
        <span className={styles.label}>{label}</span>
        <span className={styles.eta} aria-live="off">{eta}</span>
      </div>
      <div className={styles.track}>
        <div className={styles.fill} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
