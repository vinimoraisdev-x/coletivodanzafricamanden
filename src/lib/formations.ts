import type { Album, Formation } from "@/lib/types";

const TIME_TOKEN =
  /\b\d{1,2}h(?:\d{2})?(?:\s*(?:às|as)\s*\d{1,2}h(?:\d{2})?)?/gi;

function cleanSchedule(value: string) {
  return value
    .replace(/\s{2,}/g, " ")
    .replace(/\s+([,.;])/g, "$1")
    .replace(/,\s*,+/g, ",")
    .replace(/,\s*\./g, ".")
    .replace(/\.\s*\./g, ".")
    .replace(/^[,\s.;]+|[,\s.;]+$/g, "")
    .trim();
}

function looksLikeDate(value: string) {
  return (
    /\d/.test(value) ||
    /(segunda|terça|terca|quarta|quinta|sexta|sábado|sabado|domingo|janeiro|fevereiro|março|marco|abril|maio|junho|julho|agosto|setembro|outubro|novembro|dezembro)/i.test(
      value,
    )
  );
}

export function formationPhoto(album: Album, cover?: string) {
  const chosen = cover?.trim();
  if (chosen) {
    const photo = album.photos.find((item) => item.src === chosen);
    if (photo) return photo;
    if (album.cover === chosen) return { src: album.cover, alt: album.title };
  }

  const photo = album.photos.find(
    (item) => !/^(cartaz|card |peça |programação|certificado da)/i.test(item.alt),
  );
  return photo ?? { src: album.cover, alt: album.title };
}

export function formationSchedule(item: Formation) {
  const when = item.when?.trim() ?? "";
  const times = [...when.matchAll(TIME_TOKEN)].map((match) =>
    match[0].replace(/\s+/g, " "),
  );
  const uniqueTimes = [...new Set(times)];
  const leftover = cleanSchedule(when.replace(TIME_TOKEN, " "));

  if (uniqueTimes.length && !looksLikeDate(leftover)) {
    return {
      date: item.year || "A confirmar",
      time: when || uniqueTimes.join(" · "),
    };
  }

  const dateBase = leftover || item.year || "A confirmar";
  const date =
    item.year && dateBase !== item.year && !dateBase.includes(item.year)
      ? `${dateBase} · ${item.year}`
      : dateBase;

  return {
    date,
    time: uniqueTimes.length ? uniqueTimes.join(" · ") : "A confirmar",
  };
}
