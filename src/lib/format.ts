export function formatDate(iso: string) {
  if (!iso) return "";
  const date = new Date(`${iso}T12:00:00`);
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(date);
}

export function formatDateParts(iso: string) {
  if (!iso) {
    return { day: "", month: "", year: "", weekday: "" };
  }
  const date = new Date(`${iso}T12:00:00`);
  return {
    day: new Intl.DateTimeFormat("pt-BR", { day: "2-digit" }).format(date),
    month: new Intl.DateTimeFormat("pt-BR", { month: "short" })
      .format(date)
      .replace(".", ""),
    year: new Intl.DateTimeFormat("pt-BR", { year: "numeric" }).format(date),
    weekday: new Intl.DateTimeFormat("pt-BR", { weekday: "long" }).format(date),
  };
}

export function statusLabel(status: string) {
  const map: Record<string, string> = {
    inscricoes: "Inscrições abertas",
    "em-breve": "Em breve",
    realizado: "Realizado",
  };
  return map[status] ?? status;
}
