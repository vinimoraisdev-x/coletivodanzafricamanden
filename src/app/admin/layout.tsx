import Link from "next/link";
import { getSession } from "@/lib/auth";
import { COLLECTIONS_META } from "@/lib/cms";
import { COLLECTIONS } from "@/lib/types";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();
  const logged = Boolean(session);
  const admin = session?.role === "admin";

  return (
    <div
      className={`flex bg-night text-bone ${logged ? "min-h-[calc(100svh-2.5rem)]" : "min-h-screen"}`}
    >
      {logged ? (
        <aside className="hidden w-56 shrink-0 border-r border-gold/15 px-4 py-5 lg:flex lg:flex-col">
          <nav className="grid gap-1 text-sm">
            <Link
              href="/admin"
              className="rounded-xl px-3 py-2 text-bone/80 hover:bg-white/5 hover:text-gold"
            >
              Início
            </Link>
            {COLLECTIONS.map((name) => (
              <Link
                key={name}
                href={`/admin/${name}`}
                className="rounded-xl px-3 py-2 text-bone/80 hover:bg-white/5 hover:text-gold"
              >
                {COLLECTIONS_META[name].title}
              </Link>
            ))}
            {admin ? (
              <Link
                href="/admin/usuarios"
                className="rounded-xl px-3 py-2 text-bone/80 hover:bg-white/5 hover:text-gold"
              >
                Usuários
              </Link>
            ) : null}
          </nav>
          <div className="mt-auto pt-8">
            <Link href="/" className="text-xs uppercase tracking-[0.16em] text-bone/50">
              Ver site
            </Link>
          </div>
        </aside>
      ) : null}
      <div className="min-w-0 flex-1">
        {logged ? (
          <nav className="flex gap-2 overflow-x-auto border-b border-gold/15 px-3 py-3 lg:hidden">
            <Link
              href="/admin"
              className="shrink-0 rounded-full border border-gold/25 px-3 py-1.5 text-xs text-gold"
            >
              Início
            </Link>
            {COLLECTIONS.map((name) => (
              <Link
                key={name}
                href={`/admin/${name}`}
                className="shrink-0 rounded-full border border-gold/25 px-3 py-1.5 text-xs text-gold"
              >
                {COLLECTIONS_META[name].title}
              </Link>
            ))}
            {admin ? (
              <Link
                href="/admin/usuarios"
                className="shrink-0 rounded-full border border-gold/25 px-3 py-1.5 text-xs text-gold"
              >
                Usuários
              </Link>
            ) : null}
          </nav>
        ) : null}
        {children}
      </div>
    </div>
  );
}
