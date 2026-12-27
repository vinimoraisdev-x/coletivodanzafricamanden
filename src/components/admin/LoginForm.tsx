"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

export function LoginForm() {
  const router = useRouter();
  const [error, setError] = useState("");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const username = String(form.get("username") ?? "");
    const password = String(form.get("password") ?? "");
    const response = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });
    if (!response.ok) {
      setError("Usuário ou senha incorretos.");
      return;
    }
    router.push("/admin");
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="mx-auto mt-10 w-[calc(100%-2rem)] max-w-sm rounded-3xl bg-white/5 p-6 sm:mt-24 sm:p-8">
      <p className="kicker text-gold">Editor de conteúdo</p>
      <h1 className="font-display mt-3 text-3xl">Entrar</h1>
      <label className="mt-6 grid gap-2 text-sm">
        Usuário
        <input
          type="text"
          name="username"
          autoComplete="username"
          required
          className="rounded-2xl border border-gold/20 bg-night px-4 py-3"
        />
      </label>
      <label className="mt-4 grid gap-2 text-sm">
        Senha
        <input
          type="password"
          name="password"
          autoComplete="current-password"
          required
          className="rounded-2xl border border-gold/20 bg-night px-4 py-3"
        />
      </label>
      {error ? <p className="mt-3 text-sm text-clay">{error}</p> : null}
      <button
        type="submit"
        className="mt-6 w-full rounded-full bg-clay py-3 text-sm uppercase tracking-[0.16em]"
      >
        Acessar
      </button>
      <Link
        href="/admin/recuperar"
        className="mt-3 flex w-full items-center justify-center rounded-full border border-gold/30 py-3 text-sm uppercase tracking-[0.16em] text-gold hover:bg-gold/10"
      >
        Esqueci a senha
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
