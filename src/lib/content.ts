import { promises as fs } from "fs";
import path from "path";
import { mediaUrl } from "@/lib/media";
import { createAdminClient, hasSupabaseConfig } from "@/lib/supabase";
import type {
  Album,
  Article,
  CollectionName,
  EventItem,
  Formation,
  Master,
  Message,
  Person,
  Rhythm,
  Site,
  VideoItem,
} from "./types";

const LIST_COLLECTIONS = [
  "equipe",
  "mestres",
  "ritmos",
  "eventos",
  "noticias",
  "formacoes",
  "albuns",
  "videos",
] as const;

type ListCollection = (typeof LIST_COLLECTIONS)[number];

function isListCollection(name: CollectionName): name is ListCollection {
  return (LIST_COLLECTIONS as readonly string[]).includes(name);
}

const contentRoot = path.join(process.cwd(), "content");

async function readJson<T>(file: string): Promise<T> {
  const raw = await fs.readFile(path.join(contentRoot, file), "utf8");
  return JSON.parse(raw) as T;
}

async function writeJson(file: string, data: unknown) {
  await fs.writeFile(
    path.join(contentRoot, file),
    `${JSON.stringify(data, null, 2)}\n`,
    "utf8",
  );
}

function fail(error: { message: string } | null, fallback: string) {
  if (error) throw new Error(error.message || fallback);
}

function withMedia<T>(value: T): T {
  if (typeof value === "string") return mediaUrl(value) as T;
  if (Array.isArray(value)) return value.map((item) => withMedia(item)) as T;
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [key, withMedia(item)]),
    ) as T;
  }
  return value;
}

async function readList<T>(table: ListCollection): Promise<T[]> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from(table)
    .select("data")
    .order("position", { ascending: true });
  fail(error, `Não foi possível ler ${table}.`);
  return (data ?? []).map((row) => row.data as T);
}

async function writeList(table: ListCollection, items: unknown) {
  if (!Array.isArray(items)) {
    throw new Error("A coleção precisa ser uma lista.");
  }
  const supabase = createAdminClient();
  const { error: deleteError } = await supabase
    .from(table)
    .delete()
    .gte("position", 0);
  fail(deleteError, `Não foi possível atualizar ${table}.`);
  if (items.length === 0) return;
  const { error } = await supabase.from(table).insert(
    items.map((item, position) => ({
      position,
      data: item,
    })),
  );
  fail(error, `Não foi possível salvar ${table}.`);
}

function messageFromRow(row: {
  id: string;
  name: string;
  email: string;
  subject: string;
  body: string;
  created_at: string;
}): Message {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    subject: row.subject,
    body: row.body,
    createdAt: row.created_at,
  };
}

export async function getSite() {
  if (!hasSupabaseConfig()) return withMedia(await readJson<Site>("site.json"));
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("site")
    .select("data")
    .eq("id", 1)
    .maybeSingle();
  fail(error, "Não foi possível ler o site.");
  if (!data?.data) throw new Error("O conteúdo do site ainda não foi carregado no Supabase.");
  return withMedia(data.data as Site);
}

export async function getEquipe() {
  if (!hasSupabaseConfig()) return withMedia(await readJson<Person[]>("equipe.json"));
  return withMedia(await readList<Person>("equipe"));
}

export async function getPessoa(slug: string) {
  const all = await getEquipe();
  return all.find((item) => item.slug === slug);
}

export async function getMestres() {
  if (!hasSupabaseConfig()) return withMedia(await readJson<Master[]>("mestres.json"));
  return withMedia(await readList<Master>("mestres"));
}

export async function getMestre(slug: string) {
  const all = await getMestres();
  return all.find((item) => item.slug === slug);
}

export async function getRitmos() {
  const all = hasSupabaseConfig()
    ? withMedia(await readList<Rhythm>("ritmos"))
    : withMedia(await readJson<Rhythm[]>("ritmos.json"));
  return all.sort((a, b) => a.order - b.order);
}

export async function getRitmo(slug: string) {
  const all = await getRitmos();
  return all.find((item) => item.slug === slug);
}

export async function getEventos() {
  const all = hasSupabaseConfig()
    ? withMedia(await readList<EventItem>("eventos"))
    : withMedia(await readJson<EventItem[]>("eventos.json"));
  return all.sort((a, b) => b.date.localeCompare(a.date));
}

export async function getNoticias() {
  const all = hasSupabaseConfig()
    ? withMedia(await readList<Article>("noticias"))
    : withMedia(await readJson<Article[]>("noticias.json"));
  return all.sort((a, b) => b.date.localeCompare(a.date));
}

export async function getNoticia(slug: string) {
  const all = await getNoticias();
  return all.find((item) => item.slug === slug);
}

export async function getFormacoes() {
  if (!hasSupabaseConfig()) return withMedia(await readJson<Formation[]>("formacoes.json"));
  return withMedia(await readList<Formation>("formacoes"));
}

export async function getFormacao(slug: string) {
  const all = await getFormacoes();
  return all.find((item) => item.slug === slug);
}

export async function getAlbuns() {
  if (!hasSupabaseConfig()) return withMedia(await readJson<Album[]>("albuns.json"));
  return withMedia(await readList<Album>("albuns"));
}

export async function getAlbum(slug: string) {
  const all = await getAlbuns();
  return all.find((item) => item.slug === slug);
}

export async function getVideos() {
  const all = hasSupabaseConfig()
    ? withMedia(await readList<VideoItem>("videos"))
    : withMedia(await readJson<VideoItem[]>("videos.json"));
  return all.sort((a, b) => b.date.localeCompare(a.date));
}

export async function getMensagens() {
  if (!hasSupabaseConfig()) return readJson<Message[]>("mensagens.json");
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("mensagens")
    .select("id, name, email, subject, body, created_at")
    .order("created_at", { ascending: false });
  fail(error, "Não foi possível ler as mensagens.");
  return (data ?? []).map(messageFromRow);
}

export async function saveCollection(name: CollectionName, data: unknown) {
  if (!hasSupabaseConfig()) {
    await writeJson(`${name}.json`, data);
    return;
  }
  const supabase = createAdminClient();

  if (name === "site") {
    const { error } = await supabase.from("site").upsert({
      id: 1,
      data,
      updated_at: new Date().toISOString(),
    });
    fail(error, "Não foi possível salvar o site.");
    return;
  }

  if (name === "mensagens") {
    if (!Array.isArray(data)) {
      throw new Error("A coleção precisa ser uma lista.");
    }
    const rows = (data as Message[]).map((item) => ({
      id: item.id || crypto.randomUUID(),
      name: item.name,
      email: item.email,
      subject: item.subject,
      body: item.body,
      created_at: item.createdAt || new Date().toISOString(),
    }));
    const { error: deleteError } = await supabase
      .from("mensagens")
      .delete()
      .neq("id", "");
    fail(deleteError, "Não foi possível atualizar as mensagens.");
    if (rows.length === 0) return;
    const { error } = await supabase.from("mensagens").insert(rows);
    fail(error, "Não foi possível salvar as mensagens.");
    return;
  }

  if (!isListCollection(name)) {
    throw new Error("Coleção inválida.");
  }
  await writeList(name, data);
}

export async function addMessage(input: Omit<Message, "id" | "createdAt">) {
  const next: Message = {
    ...input,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
  };
  if (!hasSupabaseConfig()) {
    const all = await getMensagens();
    all.unshift(next);
    await writeJson("mensagens.json", all);
    return next;
  }
  const supabase = createAdminClient();
  const { error } = await supabase.from("mensagens").insert({
    id: next.id,
    name: next.name,
    email: next.email,
    subject: next.subject,
    body: next.body,
    created_at: next.createdAt,
  });
  fail(error, "Não foi possível gravar a mensagem.");
  return next;
}

export async function getCollection(name: CollectionName) {
  if (!hasSupabaseConfig()) return withMedia(await readJson<unknown>(`${name}.json`));
  if (name === "site") return getSite();
  if (name === "mensagens") return getMensagens();
  if (!isListCollection(name)) throw new Error("Coleção inválida.");
  return withMedia(await readList(name));
}
