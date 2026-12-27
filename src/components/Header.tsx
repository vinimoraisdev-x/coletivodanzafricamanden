"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ChevronDown, Menu, X } from "lucide-react";
import { headerLinks } from "@/lib/nav";
import { Logo } from "./Logo";
import { ThemeToggle } from "./ThemeToggle";

export function Header({
  equipe,
}: {
  equipe: { slug: string; name: string }[];
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [peopleOpen, setPeopleOpen] = useState(false);
  const [submenuClosed, setSubmenuClosed] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const previousPath = useRef(pathname);

  useEffect(() => {
    if (previousPath.current === pathname) return;
    previousPath.current = pathname;
    setOpen(false);
    setPeopleOpen(false);
    setSubmenuClosed(true);
    const active = document.activeElement;
    if (active instanceof HTMLElement && menuRef.current?.contains(active)) {
      active.blur();
    }
  }, [pathname]);

  function dismissSubmenu() {
    setSubmenuClosed(true);
    const active = document.activeElement;
    if (active instanceof HTMLElement) active.blur();
  }

  return (
    <header className="site-header sticky top-0 z-50 border-b border-gold/20 bg-night/95 text-bone backdrop-blur-md">
      <div className="brand-stripe h-1 w-full" />
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3">
        <Link href="/" className="flex items-center gap-3 text-bone">
          <Logo variant="mark" className="logo-swap h-11 w-11 object-contain md:hidden" />
          <Logo
            variant="wordmark"
            className="logo-swap hidden h-12 w-auto object-contain md:block"
          />
        </Link>

        <nav className="hidden items-center gap-4 xl:flex">
          <div
            ref={menuRef}
            className="group relative"
            onMouseEnter={() => setSubmenuClosed(false)}
            onMouseLeave={() => {
              setSubmenuClosed(false);
              const active = document.activeElement;
              if (active instanceof HTMLElement && menuRef.current?.contains(active)) {
                active.blur();
              }
            }}
          >
            <Link
              href="/sobre"
              className="inline-flex items-center gap-1 text-[0.72rem] uppercase tracking-[0.14em] text-bone/80 transition hover:text-gold"
            >
              O coletivo
              <ChevronDown size={12} className="opacity-70" />
            </Link>
            <div
              className={`invisible absolute left-0 top-full z-50 pt-3 opacity-0 transition ${
                submenuClosed
                  ? "pointer-events-none"
                  : "group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100"
              }`}
            >
              <div className="site-menu grid max-h-[70vh] w-64 overflow-auto rounded-2xl border border-gold/25 bg-night py-2 shadow-2xl">
                {equipe.map((pessoa) => (
                  <Link
                    key={pessoa.slug}
                    href={`/sobre/${pessoa.slug}`}
                    onClick={dismissSubmenu}
                    className="px-4 py-2 text-sm text-bone/85 transition hover:bg-white/5 hover:text-gold"
                  >
                    {pessoa.name}
                  </Link>
                ))}
              </div>
            </div>
          </div>
          {headerLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-[0.72rem] uppercase tracking-[0.14em] text-bone/80 transition hover:text-gold"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <button
            type="button"
            className="rounded-full border border-gold/30 p-2 xl:hidden"
            onClick={() => setOpen((value) => !value)}
            aria-label={open ? "Fechar menu" : "Abrir menu"}
          >
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {open ? (
        <nav className="grid gap-1 border-t border-gold/15 px-5 py-4 xl:hidden">
          <Link
            href="/sobre"
            onClick={() => setOpen(false)}
            className="py-2 text-sm uppercase tracking-[0.16em] text-bone/90"
          >
            O coletivo
          </Link>
          <button
            type="button"
            className="flex items-center gap-2 py-1 text-left text-xs uppercase tracking-[0.16em] text-gold"
            onClick={() => setPeopleOpen((value) => !value)}
            aria-expanded={peopleOpen}
          >
            Integrantes
            <ChevronDown size={14} />
          </button>
          {peopleOpen
            ? equipe.map((pessoa) => (
                <Link
                  key={pessoa.slug}
                  href={`/sobre/${pessoa.slug}`}
                  onClick={() => {
                    setOpen(false);
                    setPeopleOpen(false);
                  }}
                  className="py-1.5 pl-4 text-sm text-bone/80"
                >
                  {pessoa.name}
                </Link>
              ))
            : null}
          {headerLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              className="py-2 text-sm uppercase tracking-[0.16em] text-bone/90"
            >
              {link.label}
            </Link>
          ))}
        </nav>
      ) : null}
    </header>
  );
}
