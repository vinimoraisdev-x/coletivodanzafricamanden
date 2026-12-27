"use client";

import { usePathname } from "next/navigation";
import {
  contactWhatsappMessage,
  footerWhatsappMessage,
  parsePhones,
  whatsappHref,
} from "@/lib/whatsapp";

function WhatsAppIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" fill="currentColor">
      <path d="M12.04 2C6.58 2 2.15 6.4 2.15 11.83c0 1.74.46 3.44 1.33 4.94L2 22l5.39-1.41a10 10 0 0 0 4.65 1.18h.01c5.46 0 9.89-4.4 9.89-9.84C21.94 6.4 17.5 2 12.04 2Zm5.76 14.16c-.24.68-1.4 1.25-1.94 1.33-.5.07-1.13.1-1.82-.11-.42-.13-.96-.31-1.65-.61-2.9-1.25-4.79-4.17-4.93-4.36-.14-.19-1.15-1.53-1.15-2.92 0-1.39.73-2.07.99-2.35.26-.28.57-.35.76-.35h.55c.17 0 .41-.07.64.49.24.58.81 2 .88 2.14.07.14.12.31.02.5-.1.19-.14.31-.28.48-.14.17-.3.37-.42.5-.14.14-.28.29-.12.56.16.28.71 1.17 1.53 1.9 1.05.93 1.94 1.22 2.21 1.36.28.14.44.12.6-.07.17-.19.7-.81.89-1.09.19-.28.37-.23.64-.14.26.1 1.66.78 1.95.92.28.14.47.21.54.33.07.12.07.68-.17 1.36Z" />
    </svg>
  );
}

export function WhatsAppPhones({
  phone,
  origin,
  variant,
}: {
  phone?: string;
  origin: "contato" | "rodape";
  variant: "buttons" | "text";
}) {
  const pathname = usePathname();
  const phones = parsePhones(phone);
  if (!phones.length) return null;

  const message =
    origin === "contato"
      ? contactWhatsappMessage()
      : footerWhatsappMessage(pathname);

  if (variant === "buttons") {
    return (
      <div className="flex flex-col gap-2">
        {phones.map((item) => (
          <a
            key={item.e164}
            href={whatsappHref(item.e164, message)}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-3 rounded-full border border-gold/35 px-4 py-2.5 text-sm text-bone transition hover:border-gold hover:bg-gold/10"
          >
            <WhatsAppIcon className="h-4 w-4 text-gold" />
            <span>{item.display}</span>
          </a>
        ))}
      </div>
    );
  }

  return (
    <span className="inline-flex flex-wrap items-center gap-x-2 gap-y-1">
      {phones.map((item, index) => (
        <span key={item.e164} className="inline-flex items-center gap-2">
          {index > 0 ? <span aria-hidden="true">·</span> : null}
          <a
            href={whatsappHref(item.e164, message)}
            target="_blank"
            rel="noreferrer"
          >
            {item.display}
          </a>
        </span>
      ))}
    </span>
  );
}
