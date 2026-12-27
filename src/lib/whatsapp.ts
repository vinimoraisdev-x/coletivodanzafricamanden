import { mainMenuLinks } from "@/lib/nav";

export type PhoneContact = {
  display: string;
  e164: string;
};

export function parsePhones(phone?: string): PhoneContact[] {
  if (!phone) return [];

  return phone
    .split(/[·|,;/]+/)
    .map((part) => part.trim())
    .filter(Boolean)
    .map((display) => {
      const digits = display.replace(/\D/g, "");
      const e164 = digits.startsWith("55") ? digits : `55${digits}`;
      return { display, e164 };
    })
    .filter((item) => item.e164.length >= 12);
}

export function pageLabel(pathname: string) {
  if (pathname === "/") return "Início";
  if (pathname.startsWith("/sobre/")) return "Integrante";
  if (pathname.startsWith("/galeria/")) return "Álbum";
  if (pathname.startsWith("/noticias/")) return "Notícia";
  if (pathname.startsWith("/formacoes/")) return "Formação";

  return (
    mainMenuLinks.find((link) => link.href === pathname)?.label ?? "site"
  );
}

export function whatsappHref(e164: string, message: string) {
  return `https://wa.me/${e164}?text=${encodeURIComponent(message)}`;
}

export function contactWhatsappMessage() {
  return "Olá! Vim pelo contato do site do DanzÁfrica Mandén.";
}

export function footerWhatsappMessage(pathname: string) {
  return `Olá! Vim pelo rodapé da página ${pageLabel(pathname)} do site do DanzÁfrica Mandén.`;
}
