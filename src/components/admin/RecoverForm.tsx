"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";

export function RecoverForm() {
  const [error, setError] = useState("");
  const [done, setDone] = useState("");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const username = String(new FormData(event.currentTarget).get("username") ?? "");
    const response = await fetch("/api/admin/recover", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username }),
    });
    const payload = await response.json();
    if (!response.ok) {
      setError(payload.error || "Não foi possível enviar o pedido.");
      return;
    }
    setDone(payload.message);
  }

  return (
    <form onSubmit={onSubmit} className="mx-auto mt-10 w-[calc(100%-2rem)] max-w-sm rounded-3xl bg-white/5 p-6 sm:mt-24 sm:p-8">
      <p className="kicker text-gold">Editor de conteúdo</p>
      <h1 className="font-display mt-3 text-3xl">Esqueci a senha</h1>
      <p className="mt-3 text-sm text-bone/65">
        Informe o usuário ou o e-mail. O administrador recebe o pedido e redefine o acesso.
      </p>
      <label className="mt-6 grid gap-2 text-sm">
        Usuário ou e-mail
        <input
          type="text"
          name="username"
          required
          className="rounded-2xl border border-gold/20 bg-night px-4 py-3"
        />
      </label>
      {error ? <p className="mt-3 text-sm text-clay">{error}</p> : null}
      {done ? <p className="mt-3 text-sm text-gold">{done}</p> : null}
      <button
        type="submit"
        className="mt-6 w-full rounded-full bg-clay py-3 text-sm uppercase tracking-[0.16em]"
      >
        Enviar pedido
      </button>
      <Link
        href="/admin/login"
        className="mt-3 flex w-full items-center justify-center rounded-full border border-gold/30 py-3 text-sm uppercase tracking-[0.16em] text-gold hover:bg-gold/10"
      >
        Voltar ao login
      </Link>
      <Link
        href="/"
        className="mt-3 flex w-full items-center justify-center rounded-full border border-gold/20 py-3 text-sm uppercase tracking-[0.16em] text-bone/70 hover:bg-white/5"
      >
        Ir para a home
      </Link>
    </form>
  );
}
