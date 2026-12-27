"use client";

import { FormEvent, useEffect, useState } from "react";
import type { PublicUser, RecoveryRequest } from "@/lib/users";

const inputClass =
  "w-full min-w-0 rounded-2xl border border-gold/20 bg-black/20 px-4 py-3 text-sm text-bone outline-none focus:border-gold/50";

type Draft = {
  name: string;
  username: string;
  email: string;
  password: string;
};

const emptyDraft: Draft = {
  name: "",
  username: "",
  email: "",
  password: "",
};

export function UserManager({ currentUserId }: { currentUserId: string }) {
  const [users, setUsers] = useState<PublicUser[]>([]);
  const [recoveries, setRecoveries] = useState<RecoveryRequest[]>([]);
  const [selected, setSelected] = useState<string | "new" | null>(null);
  const [draft, setDraft] = useState<Draft>(emptyDraft);
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);

  async function load() {
    const response = await fetch("/api/admin/users");
    if (!response.ok) {
      setStatus("Não foi possível carregar os usuários.");
      setLoading(false);
      return;
    }
    const payload = await response.json();
    setUsers(payload.users ?? []);
    setRecoveries(payload.recoveries ?? []);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  function openNew() {
    setSelected("new");
    setDraft(emptyDraft);
    setStatus("");
  }

  function openUser(user: PublicUser) {
    setSelected(user.id);
    setDraft({
      name: user.name,
      username: user.username,
      email: user.email,
      password: "",
    });
    setStatus("");
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("Salvando…");
    const isNew = selected === "new";
    const editing = users.find((user) => user.id === selected);
    const response = await fetch(
      isNew ? "/api/admin/users" : `/api/admin/users/${selected}`,
      {
        method: isNew ? "POST" : "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...draft,
          role: editing?.username === "admin" ? "admin" : "editor",
        }),
      },
    );
    const payload = await response.json();
    if (!response.ok) {
      setStatus(payload.error || "Não foi possível salvar.");
      return;
    }
    await load();
    setSelected(payload.user.id);
    setDraft({
      name: payload.user.name,
      username: payload.user.username,
      email: payload.user.email,
      password: "",
    });
    setStatus(isNew ? "Usuário criado." : "Usuário atualizado.");
  }

  async function removeUser() {
    if (!selected || selected === "new") return;
    const user = users.find((item) => item.id === selected);
    if (!user) return;
    if (!window.confirm(`Remover ${user.name}?`)) return;
    const response = await fetch(`/api/admin/users/${selected}`, { method: "DELETE" });
    const payload = await response.json();
    if (!response.ok) {
      setStatus(payload.error || "Não foi possível remover.");
      return;
    }
    setSelected(null);
    setDraft(emptyDraft);
    await load();
    setStatus("Usuário removido.");
  }

  if (loading) {
    return <p className="p-4 text-bone/60 sm:p-8">Carregando…</p>;
  }

  const current = selected && selected !== "new" ? users.find((user) => user.id === selected) : null;
  const editingAdmin = current?.username === "admin";

  return (
    <div className="min-w-0 p-4 sm:p-6 lg:p-10">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <p className="kicker text-gold">Área restrita</p>
          <h1 className="font-display mt-2 text-3xl sm:text-4xl">Usuários</h1>
          <p className="mt-3 max-w-2xl text-sm text-bone/65">
            Somente o usuário admin é administrador. As outras contas entram como editoras.
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="rounded-full border border-gold/30 px-4 py-2 text-xs uppercase tracking-[0.14em]"
        >
          Novo usuário
        </button>
      </div>

      {recoveries.length > 0 ? (
        <section className="mb-8 rounded-3xl border border-gold/20 p-5">
          <p className="kicker text-gold">Pedidos de senha</p>
          <ul className="mt-4 grid gap-2">
            {recoveries.map((item) => (
              <li key={item.id} className="flex flex-wrap items-center justify-between gap-3 text-sm">
                <span>
                  {item.username} pediu uma nova senha em{" "}
                  {new Date(item.createdAt).toLocaleString("pt-BR")}
                </span>
                <button
                  type="button"
                  className="text-xs uppercase tracking-[0.14em] text-gold"
                  onClick={() => {
                    const user = users.find((entry) => entry.id === item.userId);
                    if (user) openUser(user);
                  }}
                >
                  Redefinir
                </button>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,18rem)_1fr]">
        <ul className="grid gap-2 self-start">
          {users.map((user) => (
            <li key={user.id}>
              <button
                type="button"
                onClick={() => openUser(user)}
                className={`w-full rounded-2xl border px-4 py-3 text-left ${
                  selected === user.id
                    ? "border-gold/50 bg-white/5"
                    : "border-gold/15 hover:bg-white/5"
                }`}
              >
                <span className="block text-sm">{user.name}</span>
                <span className="mt-1 block text-xs text-bone/50">
                  {user.username} · {user.role === "admin" ? "Administrador" : "Editor"}
                </span>
              </button>
            </li>
          ))}
        </ul>

        {selected ? (
          <form onSubmit={onSubmit} className="min-w-0 rounded-3xl border border-gold/15 p-4 sm:p-6">
            <h2 className="font-display text-2xl">
              {selected === "new" ? "Novo usuário" : current?.name}
            </h2>
            <div className="mt-6 grid gap-4 md:grid-cols-2">
              <label className="grid gap-2 text-sm">
                Nome
                <input
                  className={inputClass}
                  value={draft.name}
                  onChange={(event) => setDraft({ ...draft, name: event.target.value })}
                  required
                />
              </label>
              <label className="grid gap-2 text-sm">
                Usuário
                <input
                  className={inputClass}
                  value={draft.username}
                  onChange={(event) => setDraft({ ...draft, username: event.target.value })}
                  required
                  readOnly={editingAdmin}
                />
              </label>
              <label className="grid gap-2 text-sm">
                E-mail
                <input
                  type="email"
                  className={inputClass}
                  value={draft.email}
                  onChange={(event) => setDraft({ ...draft, email: event.target.value })}
                />
              </label>
              <label className="grid gap-2 text-sm">
                Função
                <input
                  className={inputClass}
                  value={editingAdmin ? "Administrador" : "Editor"}
                  readOnly
                />
              </label>
              <label className="grid gap-2 text-sm md:col-span-2">
                {selected === "new" ? "Senha" : "Nova senha"}
                <input
                  type="password"
                  className={inputClass}
                  value={draft.password}
                  onChange={(event) => setDraft({ ...draft, password: event.target.value })}
                  required={selected === "new"}
                  placeholder={selected === "new" ? "" : "Deixe em branco para manter"}
                />
              </label>
            </div>
            {status ? <p className="mt-4 text-sm text-gold">{status}</p> : null}
            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="submit"
                className="rounded-full bg-clay px-5 py-2 text-xs uppercase tracking-[0.16em]"
              >
                Salvar
              </button>
              {selected !== "new" && current?.id !== currentUserId && !editingAdmin ? (
                <button
                  type="button"
                  onClick={removeUser}
                  className="rounded-full border border-gold/20 px-5 py-2 text-xs uppercase tracking-[0.16em] text-bone/70"
                >
                  Remover
                </button>
              ) : null}
            </div>
          </form>
        ) : (
          <p className="text-sm text-bone/55">Escolha um usuário ou crie um novo.</p>
        )}
      </div>
      {status && !selected ? <p className="mt-4 text-sm text-gold">{status}</p> : null}
    </div>
  );
}
