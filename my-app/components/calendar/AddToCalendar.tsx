"use client";

import { useState } from "react";
import { IconCalendarPlus } from "@tabler/icons-react";
import { googleCalendarUrl } from "@/lib/google-calendar";
import { track } from "@/lib/analytics";
import styles from "./add-to-calendar.module.css";

export type AddToCalendarLabels = {
  addToCalendar: string;
  due: string;
  pickDate: string;
};

/**
 * Deadline line + "Add to Google Calendar" for one action card.
 * - dueDate (stated in the document): the link is ready to use.
 * - dueRule only (timing depends on the person): they pick the date first.
 */
export default function AddToCalendar({
  title,
  detail,
  dueDate,
  dueRule,
  labels,
}: {
  title: string;
  detail?: string | null;
  dueDate?: string | null;
  dueRule?: string | null;
  labels: AddToCalendarLabels;
}) {
  const [picked, setPicked] = useState("");
  if (!dueDate && !dueRule) return null;

  const date = dueDate || picked;
  const details = [detail, dueRule].filter(Boolean).join("\n");

  return (
    <div className={styles.root}>
      <p className={styles.due}>
        {labels.due}: {dueDate ? formatDate(dueDate) : dueRule}
      </p>
      <div className={styles.row}>
        {!dueDate ? (
          <input
            type="date"
            className={styles.dateInput}
            value={picked}
            onChange={(e) => setPicked(e.target.value)}
            aria-label={labels.pickDate}
            title={labels.pickDate}
          />
        ) : null}
        {date ? (
          <a
            className={styles.link}
            href={googleCalendarUrl({ title, details, date })}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => track("calendar_added", { date_from_document: !!dueDate })}
          >
            <IconCalendarPlus size={13} aria-hidden />
            {labels.addToCalendar}
          </a>
        ) : (
          <span className={styles.hint}>{labels.pickDate}</span>
        )}
      </div>
    </div>
  );
}

function formatDate(iso: string): string {
  const [y, m, d] = iso.split("-");
  return `${m}/${d}/${y}`;
}
