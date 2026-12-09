import {
  IconAlertTriangle,
  IconChevronRight,
  IconSparkles,
} from "@tabler/icons-react";
import type { ChatEscalation, ChatUIMessage } from "@/app/api/chat/route";
import type { CitationSource } from "@/lib/citations";
import { messageMeta } from "./messages";
import styles from "./chat-panel.module.css";

function getText(message: ChatUIMessage): string {
  return message.parts
    .filter((part) => part.type === "text")
    .map((part) => part.text)
    .join("");
}

type EscalationLabels = {
  title: Record<ChatEscalation["reason"], string>;
  ask: string;
  help: string;
};

const ESCALATION_LABELS: Record<string, EscalationLabels> = {
  en: {
    title: {
      personal_status: "Not sure: this depends on your situation",
      legal_advice: "Not sure: this needs legal advice",
      no_source: "Not sure: I couldn't find this in the official instructions",
    },
    ask: "Questions to ask a lawyer or accredited representative",
    help: "Find free or low-cost help",
  },
  es: {
    title: {
      personal_status: "No estoy seguro: depende de su situación",
      legal_advice: "No estoy seguro: esto necesita asesoría legal",
      no_source: "No estoy seguro: no encontré esto en las instrucciones oficiales",
    },
    ask: "Preguntas para un abogado o representante acreditado",
    help: "Buscar ayuda gratuita o de bajo costo",
  },
  zh: {
    title: {
      personal_status: "不确定：这取决于您的具体情况",
      legal_advice: "不确定：这需要法律建议",
      no_source: "不确定：官方说明中没有找到这一点",
    },
    ask: "可以问律师或认证代表的问题",
    help: "寻找免费或低价帮助",
  },
  ar: {
    title: {
      personal_status: "لست متأكدًا: هذا يعتمد على وضعك",
      legal_advice: "لست متأكدًا: هذا يحتاج إلى استشارة قانونية",
      no_source: "لست متأكدًا: لم أجد هذا في التعليمات الرسمية",
    },
    ask: "أسئلة لمحامٍ أو ممثل معتمد",
    help: "ابحث عن مساعدة مجانية أو منخفضة التكلفة",
  },
  fr: {
    title: {
      personal_status: "Pas sûr : cela dépend de votre situation",
      legal_advice: "Pas sûr : cela demande un avis juridique",
      no_source: "Pas sûr : je n'ai pas trouvé cela dans les instructions officielles",
    },
    ask: "Questions à poser à un avocat ou à un représentant agréé",
    help: "Trouver une aide gratuite ou peu coûteuse",
  },
};

export default function MessageBubble({
  message,
  onSuggestionClick,
  citations,
  escalation,
  language = "en",
}: {
  message: ChatUIMessage;
  onSuggestionClick?: (value: string) => void;
  citations?: CitationSource[];
  escalation?: ChatEscalation;
  language?: string;
}) {
  const escalationLabels = ESCALATION_LABELS[language] ?? ESCALATION_LABELS.en;
  const text = getText(message);
  const meta = messageMeta[message.id];

  if (message.role === "user") {
    return (
      <div className={`${styles.bubble} ${styles.bubbleUser}`}>
        <p className={styles.bubbleText}>{text}</p>
      </div>
    );
  }

  return (
    <div className={`${styles.bubble} ${styles.bubbleAssistant}`}>
      <div className={styles.bubbleAvatar}>
        <IconSparkles size={11} aria-hidden />
      </div>
      <div className={styles.bubbleAssistantInner}>
        <p className={styles.bubbleText}>{text}</p>

        {escalation ? (
          <div className={styles.escalationCard} role="note">
            <p className={styles.escalationTitle}>
              <IconAlertTriangle size={14} aria-hidden />
              {escalationLabels.title[escalation.reason]}
            </p>
            {escalation.explanation ? (
              <p className={styles.escalationText}>{escalation.explanation}</p>
            ) : null}
            {escalation.askAProfessional.length > 0 ? (
              <>
                <p className={styles.escalationSubhead}>{escalationLabels.ask}</p>
                <ul className={styles.escalationList}>
                  {escalation.askAProfessional.map((q) => (
                    <li key={q}>{q}</li>
                  ))}
                </ul>
              </>
            ) : null}
            {escalation.helpLinks.length > 0 ? (
              <div className={styles.escalationLinks}>
                <span>{escalationLabels.help}:</span>
                {escalation.helpLinks.map((l) => (
                  <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer">
                    {l.label}
                  </a>
                ))}
              </div>
            ) : null}
          </div>
        ) : null}

        {meta?.suggestions ? (
          <div className={styles.suggestions}>
            {meta.suggestions.map((s) => (
              <button
                key={s}
                type="button"
                className={styles.suggestionBtn}
                onClick={() => onSuggestionClick?.(s)}
              >
                {s}
                <IconChevronRight size={12} aria-hidden />
              </button>
            ))}
          </div>
        ) : null}

        {meta?.annotations ? (
          <div className={styles.annotationStack}>
            {meta.annotations.map((annotation) => (
              <div key={annotation.title} className={styles.annotationCard}>
                <span className={styles.annotationTag}>{annotation.tag}</span>
                <p className={styles.annotationTitle}>{annotation.title}</p>
                <p className={styles.annotationDetail}>{annotation.detail}</p>
              </div>
            ))}
          </div>
        ) : null}

        {citations && citations.length > 0 ? (
          <div className={styles.citationList}>
            <span className={styles.citationLabel}>
              {citations.length === 1 ? "Source:" : "Sources:"}
            </span>
            {citations.map((c) =>
              c.href ? (
                <a
                  key={c.id ?? c.source}
                  href={c.href}
                  className={styles.citationChip}
                  title={c.snippet}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {c.label || c.source}
                </a>
              ) : (
                <span
                  key={c.source}
                  className={styles.citationChip}
                  title={c.snippet}
                >
                  {c.label || c.source}
                </span>
              ),
            )}
          </div>
        ) : null}
      </div>
    </div>
  );
}
