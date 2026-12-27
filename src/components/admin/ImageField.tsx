"use client";

import { useRef, useState } from "react";

export function ImageField({
  label,
  value,
  folder,
  albumSlug,
  choices,
  choicesOnly,
  choicesLabel = "Escolher uma foto do álbum",
  emptyChoicesHint = "Envie fotos ao álbum para escolher a capa entre elas.",
  onChange,
}: {
  label: string;
  value: string;
  folder?: string;
  albumSlug?: string;
  choices?: { src: string; label: string }[];
  choicesOnly?: boolean;
  choicesLabel?: string;
  emptyChoicesHint?: string;
  onChange: (value: string) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);

  async function upload(file: File) {
    setBusy(true);
    setStatus("Enviando imagem…");
    const body = new FormData();
    body.set("file", file);
    body.set("folder", folder ?? "uploads");
    if (albumSlug) body.set("albumSlug", albumSlug);
    const response = await fetch("/api/admin/upload", { method: "POST", body });
    const payload = (await response.json()) as { src?: string; error?: string };
    setBusy(false);
    if (!response.ok || !payload.src) {
      setStatus(payload.error ?? "Não foi possível enviar a imagem.");
      return;
    }
    onChange(payload.src);
    setStatus("Imagem enviada.");
  }

  return (
    <div className="grid gap-2">
      <p className="text-sm text-bone/80">{label}</p>
      <div className="flex min-h-40 items-center justify-center overflow-hidden rounded-2xl border border-gold/15 bg-black/30 p-3 sm:min-h-48 sm:p-4">
        {value ? (
          // Admin previews accept local files and remote covers.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={value}
            alt=""
            className="max-h-[min(32rem,70svh)] w-auto max-w-full rounded-xl object-contain"
          />
        ) : (
          <div className="flex min-h-40 items-center justify-center text-sm text-bone/45 sm:min-h-48">
            Nenhuma imagem
          </div>
        )}
      </div>
      {choicesOnly ? null : (
        <>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={busy}
              onClick={() => inputRef.current?.click()}
              className="rounded-full bg-clay px-4 py-2 text-xs uppercase tracking-[0.14em] disabled:opacity-60"
            >
              {value ? "Trocar imagem" : "Enviar imagem"}
            </button>
            {value ? (
              <button
                type="button"
                onClick={() => onChange("")}
                className="rounded-full border border-gold/25 px-4 py-2 text-xs uppercase tracking-[0.14em]"
              >
                Remover
              </button>
            ) : null}
          </div>
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            className="hidden"
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) void upload(file);
              event.target.value = "";
            }}
          />
          {status ? <p className="text-xs text-gold/80">{status}</p> : null}
        </>
      )}
      {choices?.length ? (
        <div className="grid gap-2">
          <p className="text-xs uppercase tracking-[0.14em] text-bone/50">
            {choicesLabel}
          </p>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-5">
            {choices.map((choice) => {
              const selected = choice.src === value;
              return (
                <button
                  key={choice.src}
                  type="button"
                  onClick={() => onChange(choice.src)}
                  aria-pressed={selected}
                  aria-label={`Usar como capa: ${choice.label}`}
                  className={`overflow-hidden rounded-xl border ${
                    selected
                      ? "border-gold ring-2 ring-gold/40"
                      : "border-gold/15 hover:border-gold/40"
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={choice.src}
                    alt=""
                    className="aspect-square w-full bg-black/30 object-contain"
                  />
                </button>
              );
            })}
          </div>
        </div>
      ) : choices ? (
        <p className="text-xs text-bone/45">{emptyChoicesHint}</p>
      ) : null}
    </div>
  );
}
