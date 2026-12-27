"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { renderMarkdown } from "@/lib/markdown";
import type { Rhythm } from "@/lib/types";

export function Roteiro({ ritmos }: { ritmos: Rhythm[] }) {
  const [open, setOpen] = useState<string | null>(null);

  return (
    <ol className="roteiro-list mt-8 grid items-start gap-3 md:grid-cols-2">
      {ritmos.map((ritmo) => {
        const expanded = open === ritmo.slug;
        return (
          <li key={ritmo.slug} className="roteiro-item">
            <button
              type="button"
              aria-expanded={expanded}
              onClick={() => setOpen(expanded ? null : ritmo.slug)}
              className="roteiro-toggle flex w-full items-baseline justify-between gap-4 px-5 py-4 text-left transition"
            >
              <span className="font-display text-2xl">{ritmo.name}</span>
              <span className="roteiro-index inline-flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-gold">
                {String(ritmo.order).padStart(2, "0")}
                <ChevronDown
                  size={14}
                  className={`transition ${expanded ? "rotate-180" : ""}`}
                />
              </span>
            </button>
            {expanded ? (
              <div className="roteiro-panel border-t border-gold/15 px-5 py-4">
                <p className="roteiro-meta text-xs uppercase tracking-[0.18em] text-gold">
                  Ato {String(ritmo.order).padStart(2, "0")} · {ritmo.region}
                </p>
                <p className="roteiro-character mt-3">{ritmo.character}</p>
                <div className="roteiro-body mt-4">{renderMarkdown(ritmo.body)}</div>
              </div>
            ) : null}
          </li>
        );
      })}
    </ol>
  );
}
