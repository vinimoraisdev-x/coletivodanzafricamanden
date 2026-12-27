import { createClient } from "@supabase/supabase-js";
import { readFile } from "fs/promises";
import path from "path";

const root = process.cwd();

function required(name, value) {
  if (!value) {
    throw new Error(`Defina ${name} em .env.local antes de carregar o conteúdo.`);
  }
  return value;
}

const supabase = createClient(
  required(
    "SUPABASE_URL",
    process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL,
  ),
  required(
    "SUPABASE_SECRET_KEY",
    process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY,
  ),
  { auth: { persistSession: false, autoRefreshToken: false } },
);

async function readJson(file, fallback) {
  try {
    const raw = await readFile(path.join(root, "content", file), "utf8");
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

async function replaceList(table, items) {
  const { error: deleteError } = await supabase
    .from(table)
    .delete()
    .gte("position", 0);
  if (deleteError) throw new Error(`${table}: ${deleteError.message}`);
  if (items.length === 0) return;
  const { error } = await supabase.from(table).insert(
    items.map((item, position) => ({
      position,
      data: item,
    })),
  );
  if (error) throw new Error(`${table}: ${error.message}`);
}

const site = await readJson("site.json", null);
if (!site) throw new Error("content/site.json não encontrado.");

const { error: siteError } = await supabase.from("site").upsert({
  id: 1,
  data: site,
  updated_at: new Date().toISOString(),
});
if (siteError) throw new Error(`site: ${siteError.message}`);

for (const table of [
  "equipe",
  "mestres",
  "ritmos",
  "eventos",
  "noticias",
  "formacoes",
  "albuns",
  "videos",
]) {
  await replaceList(table, await readJson(`${table}.json`, []));
}

const messages = await readJson("mensagens.json", []);
const { error: clearMessages } = await supabase.from("mensagens").delete().neq("id", "");
if (clearMessages) throw new Error(`mensagens: ${clearMessages.message}`);
if (messages.length > 0) {
  const { error } = await supabase.from("mensagens").insert(
    messages.map((item) => ({
      id: item.id,
      name: item.name,
      email: item.email,
      subject: item.subject,
      body: item.body,
      created_at: item.createdAt,
    })),
  );
  if (error) throw new Error(`mensagens: ${error.message}`);
}

const users = await readJson("usuarios.json", []);
if (users.length > 0) {
  const { data: existingUsers, error: usersReadError } = await supabase
    .from("usuarios")
    .select("id, username");
  if (usersReadError) throw new Error(`usuarios: ${usersReadError.message}`);
  const existingByUsername = new Map(
    (existingUsers ?? []).map((user) => [user.username, user.id]),
  );
  const { error } = await supabase.from("usuarios").upsert(
    users.map((user) => ({
      id: existingByUsername.get(user.username) || user.id,
      username: user.username,
      name: user.name,
      email: user.email ?? "",
      role: user.username === "admin" ? "admin" : "editor",
      password_hash: user.passwordHash,
      created_at: user.createdAt,
    })),
  );
  if (error) throw new Error(`usuarios: ${error.message}`);
}

const recoveries = await readJson("recuperacoes.json", []);
if (recoveries.length > 0) {
  const { error } = await supabase.from("recuperacoes").upsert(
    recoveries.map((item) => ({
      id: item.id,
      user_id: item.userId,
      username: item.username,
      created_at: item.createdAt,
      status: item.status,
    })),
  );
  if (error) throw new Error(`recuperacoes: ${error.message}`);
}

console.log("Conteúdo carregado no Supabase.");
