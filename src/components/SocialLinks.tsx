import type { SocialLink } from "@/lib/types";

export type SocialNetwork =
  | "instagram"
  | "youtube"
  | "facebook"
  | "mail"
  | "link";

export function networkFrom(label: string, href: string): SocialNetwork {
  const value = `${label} ${href}`.toLowerCase();
  if (href.startsWith("mailto:") || value.includes("e-mail") || value.includes("email")) {
    return "mail";
  }
  if (value.includes("instagram")) return "instagram";
  if (value.includes("youtube") || value.includes("youtu.be")) return "youtube";
  if (value.includes("facebook") || value.includes("fb.com")) return "facebook";
  return "link";
}

export function SocialIcon({
  network,
  className = "h-6 w-6",
}: {
  network: SocialNetwork;
  className?: string;
}) {
  if (network === "instagram") {
    return (
      <svg viewBox="0 0 24 24" className={className} aria-hidden="true" fill="currentColor">
        <path d="M7.5 2h9A5.5 5.5 0 0 1 22 7.5v9A5.5 5.5 0 0 1 16.5 22h-9A5.5 5.5 0 0 1 2 16.5v-9A5.5 5.5 0 0 1 7.5 2Zm0 2A3.5 3.5 0 0 0 4 7.5v9A3.5 3.5 0 0 0 7.5 20h9a3.5 3.5 0 0 0 3.5-3.5v-9A3.5 3.5 0 0 0 16.5 4h-9ZM12 7.2A4.8 4.8 0 1 1 7.2 12 4.8 4.8 0 0 1 12 7.2Zm0 2A2.8 2.8 0 1 0 14.8 12 2.8 2.8 0 0 0 12 9.2Zm5.15-3.05a1.15 1.15 0 1 1-1.15 1.15 1.15 1.15 0 0 1 1.15-1.15Z" />
      </svg>
    );
  }

  if (network === "facebook") {
    return (
      <svg viewBox="0 0 24 24" className={className} aria-hidden="true" fill="currentColor">
        <path d="M14.5 8.5V6.8c0-.7.5-1.3 1.3-1.3H17V3h-2.2C12.6 3 11 4.6 11 6.8v1.7H9v2.7h2V21h3.2v-9.8h2.3l.5-2.7h-2.8Z" />
      </svg>
    );
  }

  if (network === "youtube") {
    return (
      <svg viewBox="0 0 24 24" className={className} aria-hidden="true" fill="currentColor">
        <path d="M23.5 7.2a3.1 3.1 0 0 0-2.2-2.2C19.4 4.5 12 4.5 12 4.5s-7.4 0-9.3.5A3.1 3.1 0 0 0 .5 7.2 32.4 32.4 0 0 0 0 12a32.4 32.4 0 0 0 .5 4.8 3.1 3.1 0 0 0 2.2 2.2c1.9.5 9.3.5 9.3.5s7.4 0 9.3-.5a3.1 3.1 0 0 0 2.2-2.2A32.4 32.4 0 0 0 24 12a32.4 32.4 0 0 0-.5-4.8ZM9.8 15.5v-7l6.2 3.5-6.2 3.5Z" />
      </svg>
    );
  }

  if (network === "mail") {
    return (
      <svg viewBox="0 0 24 24" className={className} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8">
        <rect x="3.2" y="5.2" width="17.6" height="13.6" rx="2.2" />
        <path d="m4.4 7.2 7.6 5.4 7.6-5.4" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M10 13a5 5 0 0 0 7.07 0l1.41-1.41a5 5 0 0 0-7.07-7.07L10 5.93" />
      <path d="M14 11a5 5 0 0 0-7.07 0L5.52 12.4a5 5 0 0 0 7.07 7.07L14 18.07" />
    </svg>
  );
}

export function SocialLinks({
  links,
  tone = "clay",
}: {
  links: SocialLink[];
  tone?: "clay" | "footer" | "night";
}) {
  if (!links.length) return null;

  const buttonClass =
    tone === "footer"
      ? "footer-social inline-flex h-12 w-12 items-center justify-center rounded-full border border-gold/45 text-bone transition hover:border-gold hover:bg-gold/10"
      : tone === "night"
        ? "inline-flex h-12 w-12 items-center justify-center rounded-full border border-gold/45 text-bone transition hover:border-gold hover:bg-gold/10"
        : "inline-flex h-12 w-12 items-center justify-center rounded-full bg-clay text-bone transition hover:opacity-90";

  return (
    <div className="flex flex-wrap gap-3">
      {links.map((link) => {
        const network = networkFrom(link.label, link.href);
        const external = !link.href.startsWith("mailto:");
        return (
          <a
            key={link.href}
            href={link.href}
            target={external ? "_blank" : undefined}
            rel={external ? "noreferrer" : undefined}
            aria-label={link.label}
            className={buttonClass}
          >
            <SocialIcon network={network} />
          </a>
        );
      })}
    </div>
  );
}
