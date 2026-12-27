export type Site = {
  name: string;
  tagline: string;
  quote: string;
  instagram: string;
  instagramHandle: string;
  youtube?: string;
  facebook?: string;
  email: string;
  phone?: string;
  city: string;
  partner: string;
  partnerAddress: string;
  heroKicker: string;
  heroTitle: string;
  heroText: string;
  aboutShort: string;
};

export type SocialLink = {
  label: string;
  href: string;
};

export type Person = {
  slug: string;
  name: string;
  role: string;
  bio: string;
  release: string;
  photo: string;
  socials: SocialLink[];
};

export type Master = {
  slug: string;
  name: string;
  years: string;
  origin: string;
  role: string;
  summary: string;
  body: string;
};

export type Rhythm = {
  slug: string;
  name: string;
  order: number;
  region: string;
  character: string;
  summary: string;
  body: string;
};

export type EventItem = {
  slug: string;
  title: string;
  date: string;
  endDate: string;
  time?: string;
  place: string;
  type: string;
  status: "inscricoes" | "em-breve" | "realizado" | string;
  summary: string;
  body: string;
};

export type Article = {
  slug: string;
  title: string;
  date: string;
  kicker: string;
  summary: string;
  body: string;
  image: string;
  imageAlt: string;
  form1?: string;
  form2?: string;
  form1Pos?: string;
  form2Pos?: string;
  form1Opacity?: string;
  form2Opacity?: string;
};

export type Formation = {
  slug: string;
  title: string;
  mode: string;
  year: string;
  when: string;
  place: string;
  summary: string;
  body: string;
  album?: string;
  cover?: string;
  videos?: string[];
};

export type GalleryPhoto = {
  id: string;
  src: string;
  alt: string;
  credit: string;
};

export type Album = {
  id: string;
  slug: string;
  title: string;
  summary: string;
  cover: string;
  photos: GalleryPhoto[];
};

export type VideoItem = {
  id: string;
  slug: string;
  title: string;
  summary: string;
  provider: "youtube" | "vimeo" | "url";
  url: string;
  thumbnail: string;
  date: string;
};

export type Message = {
  id: string;
  name: string;
  email: string;
  subject: string;
  body: string;
  createdAt: string;
};

export const COLLECTIONS = [
  "site",
  "equipe",
  "mestres",
  "ritmos",
  "eventos",
  "noticias",
  "formacoes",
  "albuns",
  "videos",
  "mensagens",
] as const;

export type CollectionName = (typeof COLLECTIONS)[number];
