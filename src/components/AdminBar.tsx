"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogoutButton } from "./admin/LogoutButton";
import { Logo } from "./Logo";

export function AdminBar() {
  const pathname = usePathname();
  const inAdmin = pathname.startsWith("/admin");
  const href = inAdmin ? "/" : "/admin";
  const destination = inAdmin ? "Ir para o site" : "Ir para a área restrita";

  return (
    <div className="admin-bar" role="status">
      <Link
        href={href}
        className="admin-bar-brand"
        aria-label={destination}
        title={destination}
      >
        <Logo className="admin-bar-logo" />
        <span className="admin-bar-brand-text">
          <span className="admin-bar-kicker">Editor</span>
          <span className="admin-bar-name">DanzÁfrica Mandén</span>
        </span>
      </Link>
      <p className="admin-bar-label">Logado na área restrita</p>
      <LogoutButton className="admin-bar-logout" />
    </div>
  );
}
