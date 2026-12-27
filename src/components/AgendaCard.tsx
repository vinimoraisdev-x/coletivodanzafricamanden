import { formatDate, formatDateParts, statusLabel } from "@/lib/format";
import { renderMarkdown } from "@/lib/markdown";
import type { EventItem } from "@/lib/types";

export function AgendaCard({
  evento,
  compact = false,
}: {
  evento: EventItem;
  compact?: boolean;
}) {
  const parts = formatDateParts(evento.date);
  const time = evento.time?.trim();

  return (
    <article className={`agenda-card${compact ? " agenda-card-compact" : ""}`}>
      <div className="agenda-card-date">
        <span className="agenda-card-weekday">{parts.weekday}</span>
        <span className="agenda-card-day">{parts.day}</span>
        <span className="agenda-card-month">
          {parts.month} {parts.year}
        </span>
      </div>
      <div className="agenda-card-body">
        <p className="agenda-card-kicker">
          {evento.type} · {statusLabel(evento.status)}
        </p>
        <h2 className="agenda-card-title">{evento.title}</h2>
        <ul className="agenda-card-meta">
          <li>
            <span>Data</span>
            <strong>
              {formatDate(evento.date)}
              {evento.endDate ? ` a ${formatDate(evento.endDate)}` : ""}
            </strong>
          </li>
          <li>
            <span>Horário</span>
            <strong>{time || "A confirmar"}</strong>
          </li>
          <li>
            <span>Local</span>
            <strong>{evento.place}</strong>
          </li>
        </ul>
        {compact ? null : (
          <>
            <p className="agenda-card-summary">{evento.summary}</p>
            <div className="agenda-card-text">{renderMarkdown(evento.body)}</div>
          </>
        )}
      </div>
    </article>
  );
}
