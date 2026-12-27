"use client";

export function LogoutButton({ className }: { className?: string }) {
  return (
    <button
      type="button"
      className={className ?? "text-xs uppercase tracking-[0.16em] text-gold/80"}
      onClick={async () => {
        await fetch("/api/admin/logout", { method: "POST" });
        window.location.href = "/admin/login";
      }}
    >
      Sair
    </button>
  );
}
