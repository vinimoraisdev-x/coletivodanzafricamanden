export const mainMenuLinks = [
  { href: "/sobre", label: "O coletivo" },
  { href: "/tradicao", label: "Tradição" },
  { href: "/espetaculo", label: "Espetáculo" },
  { href: "/formacoes", label: "Formações" },
  { href: "/galeria", label: "Galeria" },
  { href: "/videos", label: "Vídeos" },
  { href: "/agenda", label: "Agenda" },
  { href: "/noticias", label: "Notícias" },
  { href: "/contato", label: "Contato" },
] as const;

export const headerLinks = mainMenuLinks.filter(
  (link) => link.href !== "/sobre",
);
