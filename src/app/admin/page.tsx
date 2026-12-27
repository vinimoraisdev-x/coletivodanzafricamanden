import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { COLLECTIONS_META } from "@/lib/cms";
import { COLLECTIONS } from "@/lib/types";

export default async function AdminHomePage() {
  const session = await getSession();
  if (!session) redirect("/admin/login");

  return (
    <div className="min-w-0 p-4 sm:p-8 lg:p-12">
      <p className="kicker text-gold">DanzÁfrica Mandén</p>
      <h1 className="font-display mt-3 text-3xl sm:text-4xl">Editor de conteúdo</h1>
      <p className="mt-4 max-w-xl text-bone/70">
        Escolha uma área para atualizar textos, fotos e listas do site.
      </p>
      <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {COLLECTIONS.map((name) => {
          const meta = COLLECTIONS_META[name];
          return (
            <Link
              key={name}
              href={`/admin/${name}`}
              className="rounded-3xl border border-gold/20 p-6 hover:bg-white/5"
            >
              <p className="font-display text-2xl">{meta.title}</p>
              <p className="mt-3 text-sm text-bone/60">{meta.description}</p>
            </Link>
          );
        })}
        {session.role === "admin" ? (
          <Link
            href="/admin/usuarios"
            className="rounded-3xl border border-gold/20 p-6 hover:bg-white/5"
          >
            <p className="font-display text-2xl">Usuários</p>
            <p className="mt-3 text-sm text-bone/60">
              Contas, funções e pedidos de nova senha.
            </p>
          </Link>
        ) : null}
      </div>
    </div>
  );
}
