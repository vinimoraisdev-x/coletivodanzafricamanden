import { FORM_OPACITIES, FORM_POSITIONS, FORM_SHAPES } from "@/lib/forms";
import type { CollectionName } from "@/lib/types";

export type FieldKind =
  | "text"
  | "textarea"
  | "markdown"
  | "number"
  | "date"
  | "url"
  | "image"
  | "select"
  | "slug"
  | "socials"
  | "photos"
  | "strings"
  | "album"
  | "readonly";

export type FieldDef = {
  key: string;
  label: string;
  kind: FieldKind;
  hint?: string;
  wide?: boolean;
  options?: { value: string; label: string }[];
  folder?: string;
};

export type CollectionMeta = {
  name: CollectionName;
  title: string;
  singular: string;
  newLabel: string;
  description: string;
  titleKey: string;
  subtitleKeys: string[];
  imageKey?: string;
  fields: FieldDef[];
  groups?: { title: string; keys: string[] }[];
  formGroups?: { title: string; keys: string[] }[];
  readOnly?: boolean;
};

export const COLLECTIONS_META: Record<CollectionName, CollectionMeta> = {
  site: {
    name: "site",
    title: "Site",
    singular: "site",
    newLabel: "Novo site",
    description: "Nome, redes, contato e textos da página inicial.",
    titleKey: "name",
    subtitleKeys: ["tagline"],
    fields: [
      { key: "name", label: "Nome do coletivo", kind: "text" },
      { key: "tagline", label: "Frase de apresentação", kind: "text", wide: true },
      { key: "quote", label: "Citação", kind: "textarea", wide: true },
      { key: "instagram", label: "Instagram", kind: "url" },
      { key: "instagramHandle", label: "Arroba do Instagram", kind: "text" },
      { key: "youtube", label: "YouTube", kind: "url" },
      { key: "facebook", label: "Facebook", kind: "url" },
      { key: "email", label: "E-mail", kind: "text" },
      { key: "phone", label: "Telefone", kind: "text" },
      { key: "city", label: "Cidade", kind: "text" },
      { key: "partner", label: "Parceiro", kind: "text" },
      { key: "partnerAddress", label: "Endereço do parceiro", kind: "text", wide: true },
      { key: "heroKicker", label: "Chapéu da página inicial", kind: "text" },
      { key: "heroTitle", label: "Título da página inicial", kind: "text", wide: true },
      { key: "heroText", label: "Texto da página inicial", kind: "textarea", wide: true },
      { key: "aboutShort", label: "Texto curto sobre o coletivo", kind: "textarea", wide: true },
    ],
    groups: [
      { title: "Identidade", keys: ["name", "tagline", "quote"] },
      {
        title: "Redes",
        keys: ["instagram", "instagramHandle", "youtube", "facebook"],
      },
      {
        title: "Contato",
        keys: ["email", "phone", "city", "partner", "partnerAddress"],
      },
      {
        title: "Página inicial",
        keys: ["heroKicker", "heroTitle", "heroText", "aboutShort"],
      },
    ],
  },
  equipe: {
    name: "equipe",
    title: "Equipe",
    singular: "integrante",
    newLabel: "Novo integrante",
    description: "Páginas individuais de dança e percussão.",
    titleKey: "name",
    subtitleKeys: ["role"],
    imageKey: "photo",
    fields: [
      { key: "name", label: "Nome", kind: "text" },
      { key: "slug", label: "Endereço da página", kind: "slug", hint: "Usado no link /sobre/nome" },
      { key: "role", label: "Função", kind: "text", wide: true },
      { key: "bio", label: "Apresentação curta", kind: "textarea", wide: true },
      { key: "photo", label: "Foto", kind: "image", folder: "equipe", wide: true },
      { key: "socials", label: "Redes sociais", kind: "socials", wide: true },
      { key: "release", label: "Texto da página", kind: "markdown", wide: true },
    ],
  },
  mestres: {
    name: "mestres",
    title: "Mestres",
    singular: "mestre",
    newLabel: "Novo mestre",
    description: "Referências da tradição do djembe.",
    titleKey: "name",
    subtitleKeys: ["role", "origin"],
    fields: [
      { key: "name", label: "Nome", kind: "text" },
      { key: "slug", label: "Endereço da página", kind: "slug" },
      { key: "years", label: "Anos", kind: "text" },
      { key: "origin", label: "Origem", kind: "text" },
      { key: "role", label: "Função", kind: "text", wide: true },
      { key: "summary", label: "Resumo", kind: "textarea", wide: true },
      { key: "body", label: "Texto", kind: "markdown", wide: true },
    ],
  },
  ritmos: {
    name: "ritmos",
    title: "Ritmos",
    singular: "ritmo",
    newLabel: "Novo ritmo",
    description: "Os dez atos do espetáculo.",
    titleKey: "name",
    subtitleKeys: ["region", "character"],
    fields: [
      { key: "name", label: "Nome", kind: "text" },
      { key: "slug", label: "Endereço da página", kind: "slug" },
      { key: "order", label: "Ordem no espetáculo", kind: "number" },
      { key: "region", label: "Região", kind: "text" },
      { key: "character", label: "Caráter", kind: "text", wide: true },
      { key: "summary", label: "Resumo", kind: "textarea", wide: true },
      { key: "body", label: "Texto", kind: "markdown", wide: true },
    ],
  },
  eventos: {
    name: "eventos",
    title: "Agenda",
    singular: "evento",
    newLabel: "Novo evento",
    description: "Aulas, oficinas e encontros do calendário.",
    titleKey: "title",
    subtitleKeys: ["type", "date", "place"],
    fields: [
      { key: "title", label: "Título", kind: "text", wide: true },
      { key: "slug", label: "Identificador", kind: "slug" },
      { key: "date", label: "Data", kind: "date" },
      { key: "endDate", label: "Data final", kind: "date" },
      { key: "time", label: "Horário", kind: "text", hint: "Ex.: 19h ou 9h às 12h" },
      { key: "place", label: "Local", kind: "text", wide: true },
      { key: "type", label: "Tipo", kind: "text" },
      {
        key: "status",
        label: "Situação",
        kind: "select",
        options: [
          { value: "inscricoes", label: "Inscrições abertas" },
          { value: "em-breve", label: "Em breve" },
          { value: "realizado", label: "Realizado" },
        ],
      },
      { key: "summary", label: "Resumo", kind: "textarea", wide: true },
      { key: "body", label: "Texto", kind: "markdown", wide: true },
    ],
  },
  noticias: {
    name: "noticias",
    title: "Notícias",
    singular: "notícia",
    newLabel: "Nova notícia",
    description: "Textos de imprensa e registros do coletivo.",
    titleKey: "title",
    subtitleKeys: ["kicker", "date"],
    imageKey: "image",
    fields: [
      { key: "title", label: "Título", kind: "text", wide: true },
      { key: "slug", label: "Endereço da página", kind: "slug" },
      { key: "date", label: "Data", kind: "date" },
      { key: "kicker", label: "Chapéu", kind: "text" },
      { key: "summary", label: "Resumo", kind: "textarea", wide: true },
      { key: "image", label: "Imagem", kind: "image", folder: "noticias", wide: true },
      { key: "imageAlt", label: "Descrição da imagem", kind: "text", wide: true },
      {
        key: "form1",
        label: "Forma",
        kind: "select",
        options: [...FORM_SHAPES],
      },
      {
        key: "form1Pos",
        label: "Posição",
        kind: "select",
        options: [...FORM_POSITIONS],
      },
      {
        key: "form1Opacity",
        label: "Opacidade",
        kind: "select",
        options: [...FORM_OPACITIES],
      },
      {
        key: "form2",
        label: "Forma",
        kind: "select",
        options: [{ value: "", label: "Nenhuma" }, ...FORM_SHAPES],
      },
      {
        key: "form2Pos",
        label: "Posição",
        kind: "select",
        options: [...FORM_POSITIONS],
      },
      {
        key: "form2Opacity",
        label: "Opacidade",
        kind: "select",
        options: [...FORM_OPACITIES],
      },
      { key: "body", label: "Texto", kind: "markdown", wide: true },
    ],
    formGroups: [
      { title: "Forma 1", keys: ["form1", "form1Pos", "form1Opacity"] },
      { title: "Forma 2", keys: ["form2", "form2Pos", "form2Opacity"] },
    ],
  },
  formacoes: {
    name: "formacoes",
    title: "Formações",
    singular: "formação",
    newLabel: "Nova formação",
    description: "Oficinas, cursos, aulas e corpo de dança.",
    titleKey: "title",
    subtitleKeys: ["mode", "year", "place"],
    imageKey: "cover",
    fields: [
      { key: "title", label: "Título", kind: "text", wide: true },
      { key: "slug", label: "Identificador", kind: "slug" },
      { key: "mode", label: "Modalidade", kind: "text" },
      { key: "year", label: "Ano", kind: "text" },
      { key: "when", label: "Quando", kind: "text", wide: true },
      { key: "place", label: "Local", kind: "text", wide: true },
      { key: "summary", label: "Resumo", kind: "textarea", wide: true },
      { key: "body", label: "Texto", kind: "markdown", wide: true },
      { key: "album", label: "Álbum de fotos", kind: "album" },
      {
        key: "cover",
        label: "Foto de capa do card",
        kind: "image",
        wide: true,
      },
      {
        key: "videos",
        label: "Vídeos relacionados",
        kind: "strings",
        hint: "Escolha os vídeos que aparecem nesta formação.",
        wide: true,
      },
    ],
  },
  albuns: {
    name: "albuns",
    title: "Álbuns",
    singular: "álbum",
    newLabel: "Novo álbum",
    description: "Galerias de fotos organizadas por encontro. A ordem da lista é a ordem de exibição.",
    titleKey: "title",
    subtitleKeys: ["slug"],
    imageKey: "cover",
    fields: [
      { key: "title", label: "Título", kind: "text", wide: true },
      { key: "slug", label: "Endereço da página", kind: "slug", hint: "Também define a pasta das fotos." },
      { key: "summary", label: "Resumo", kind: "textarea", wide: true },
      { key: "cover", label: "Capa", kind: "image", folder: "galeria", wide: true },
      {
        key: "photos",
        label: "Fotos",
        kind: "photos",
        hint: "Você pode enviar várias fotos ao mesmo tempo. Arraste as fotos para definir a ordem de exibição.",
        wide: true,
      },
    ],
  },
  videos: {
    name: "videos",
    title: "Vídeos",
    singular: "vídeo",
    newLabel: "Novo vídeo",
    description: "Registros em vídeo do coletivo.",
    titleKey: "title",
    subtitleKeys: ["date", "provider"],
    imageKey: "thumbnail",
    fields: [
      { key: "title", label: "Título", kind: "text", wide: true },
      { key: "slug", label: "Identificador", kind: "slug" },
      { key: "date", label: "Data", kind: "date" },
      { key: "summary", label: "Resumo", kind: "textarea", wide: true },
      {
        key: "provider",
        label: "Origem",
        kind: "select",
        options: [
          { value: "youtube", label: "YouTube" },
          { value: "vimeo", label: "Vimeo" },
          { value: "url", label: "Outro link" },
        ],
      },
      { key: "url", label: "Link do vídeo", kind: "url", wide: true },
      { key: "thumbnail", label: "Capa", kind: "image", folder: "videos", wide: true },
    ],
  },
  mensagens: {
    name: "mensagens",
    title: "Mensagens",
    singular: "mensagem",
    newLabel: "Nova mensagem",
    description: "Recados enviados pelo formulário de contato.",
    titleKey: "name",
    subtitleKeys: ["subject", "email"],
    readOnly: true,
    fields: [
      { key: "name", label: "Nome", kind: "readonly" },
      { key: "email", label: "E-mail", kind: "readonly" },
      { key: "subject", label: "Assunto", kind: "readonly" },
      { key: "createdAt", label: "Recebida em", kind: "readonly" },
      { key: "body", label: "Mensagem", kind: "readonly", wide: true },
    ],
  },
};

export function slugify(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function blankItem(collection: CollectionName): Record<string, unknown> {
  const today = new Date().toISOString().slice(0, 10);
  switch (collection) {
    case "equipe":
      return {
        slug: "",
        name: "",
        role: "",
        bio: "",
        photo: "",
        socials: [],
        release: "",
      };
    case "mestres":
      return {
        slug: "",
        name: "",
        years: "",
        origin: "",
        role: "",
        summary: "",
        body: "",
      };
    case "ritmos":
      return {
        slug: "",
        name: "",
        order: 1,
        region: "",
        character: "",
        summary: "",
        body: "",
      };
    case "eventos":
      return {
        slug: "",
        title: "",
        date: today,
        endDate: "",
        time: "",
        place: "",
        type: "Oficina",
        status: "em-breve",
        summary: "",
        body: "",
      };
    case "noticias":
      return {
        slug: "",
        title: "",
        date: today,
        kicker: "",
        summary: "",
        image: "",
        imageAlt: "",
        form1: "balafon",
        form1Pos: "bottom-right",
        form1Opacity: "60",
        form2: "flautas",
        form2Pos: "top-right",
        form2Opacity: "60",
        body: "",
      };
    case "formacoes":
      return {
        slug: "",
        title: "",
        mode: "Oficina",
        year: String(new Date().getFullYear()),
        when: "",
        place: "",
        summary: "",
        body: "",
        album: "",
        cover: "",
        videos: [],
      };
    case "albuns":
      return {
        id: crypto.randomUUID(),
        slug: "",
        title: "",
        summary: "",
        cover: "",
        photos: [],
      };
    case "videos":
      return {
        id: crypto.randomUUID(),
        slug: "",
        title: "",
        summary: "",
        provider: "youtube",
        url: "",
        thumbnail: "",
        date: today,
      };
    default:
      return {};
  }
}

export function itemTitle(item: Record<string, unknown>, meta: CollectionMeta) {
  const value = item[meta.titleKey];
  return typeof value === "string" && value.trim() ? value : `Novo ${meta.singular}`;
}

export function itemSubtitle(item: Record<string, unknown>, meta: CollectionMeta) {
  return meta.subtitleKeys
    .map((key) => item[key])
    .filter((value) => typeof value === "string" && value.trim())
    .join(" · ");
}
