"use client";

import { FormEvent, useState } from "react";

export function ContactForm() {
  const [status, setStatus] = useState<"idle" | "ok" | "error">("idle");
  const [loading, setLoading] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setStatus("idle");
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());
    const response = await fetch("/api/contato", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    setLoading(false);
    if (response.ok) {
      setStatus("ok");
      form.reset();
    } else {
      setStatus("error");
    }
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-4">
      <label className="grid gap-2 text-sm">
        Nome
        <input
          required
          name="name"
          className="rounded-2xl border border-dust/50 bg-surface px-4 py-3 text-ink"
        />
      </label>
      <label className="grid gap-2 text-sm">
        E-mail
        <input
          required
          type="email"
          name="email"
          className="rounded-2xl border border-dust/50 bg-surface px-4 py-3 text-ink"
        />
      </label>
      <label className="grid gap-2 text-sm">
        Assunto
        <input
          required
          name="subject"
          className="rounded-2xl border border-dust/50 bg-surface px-4 py-3 text-ink"
        />
      </label>
      <label className="grid gap-2 text-sm">
        Mensagem
        <textarea
          required
          name="body"
          rows={5}
          className="rounded-2xl border border-dust/50 bg-surface px-4 py-3 text-ink"
        />
      </label>
      <button
        type="submit"
        disabled={loading}
        className="rounded-full bg-clay px-6 py-3 text-sm uppercase tracking-[0.16em] text-bone disabled:opacity-60"
      >
        {loading ? "Enviando…" : "Envie sua mensagem"}
      </button>
      {status === "ok" ? (
        <p className="text-sm text-forest">Mensagem recebida. Muito obrigado, em breve entraremos em contato.</p>
      ) : null}
      {status === "error" ? (
        <p className="text-sm text-clay">Não foi possível enviar. Tente de novo.</p>
      ) : null}
    </form>
  );
}
