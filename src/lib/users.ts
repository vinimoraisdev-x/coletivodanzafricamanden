import { randomBytes, scryptSync, timingSafeEqual } from "crypto";
import { promises as fs } from "fs";
import path from "path";
import { createAdminClient, hasSupabaseConfig } from "@/lib/supabase";

function cmsPassword() {
  return process.env.CMS_PASSWORD || "manden2025";
}

export const ADMIN_USERNAME = "admin";

export type UserRole = "admin" | "editor";

export function isAdminAccount(user: { username: string; role: UserRole }) {
  return user.username === ADMIN_USERNAME && user.role === "admin";
}

export type StoredUser = {
  id: string;
  username: string;
  name: string;
  email: string;
  role: UserRole;
  passwordHash: string;
  createdAt: string;
};

export type PublicUser = Omit<StoredUser, "passwordHash">;

export type RecoveryRequest = {
  id: string;
  userId: string;
  username: string;
  createdAt: string;
  status: "pendente" | "resolvido";
};

type UserRow = {
  id: string;
  username: string;
  name: string;
  email: string;
  role: UserRole;
  password_hash: string;
  created_at: string;
};

type RecoveryRow = {
  id: string;
  user_id: string;
  username: string;
  created_at: string;
  status: "pendente" | "resolvido";
};

function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

function passwordMatches(password: string, stored: string) {
  const [salt, hash] = stored.split(":");
  if (!salt || !hash) return false;
  const next = scryptSync(password, salt, 64);
  const current = Buffer.from(hash, "hex");
  if (current.length !== next.length) return false;
  return timingSafeEqual(current, next);
}

function publicUser(user: StoredUser): PublicUser {
  const { passwordHash: _, ...rest } = user;
  return rest;
}

function fromUserRow(row: UserRow): StoredUser {
  return {
    id: row.id,
    username: row.username,
    name: row.name,
    email: row.email,
    role: row.role,
    passwordHash: row.password_hash,
    createdAt: row.created_at,
  };
}

function fromRecoveryRow(row: RecoveryRow): RecoveryRequest {
  return {
    id: row.id,
    userId: row.user_id,
    username: row.username,
    createdAt: row.created_at,
    status: row.status,
  };
}

function fail(error: { message: string } | null, fallback: string) {
  if (error) throw new Error(error.message || fallback);
}

const usersRoot = path.join(process.cwd(), "content");
const usersFile = path.join(usersRoot, "usuarios.json");
const recoveriesFile = path.join(usersRoot, "recuperacoes.json");

async function readLocalJson<T>(file: string, fallback: T): Promise<T> {
  try {
    const raw = await fs.readFile(file, "utf8");
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

async function writeLocalJson(file: string, data: unknown) {
  await fs.writeFile(file, `${JSON.stringify(data, null, 2)}\n`, "utf8");
}

function normalizeUsers(users: StoredUser[]) {
  let changed = false;
  const next = users.map((user) => {
    if (user.username === ADMIN_USERNAME) {
      if (user.role === "admin") return user;
      changed = true;
      return { ...user, role: "admin" as const };
    }
    if (user.role === "editor") return user;
    changed = true;
    return { ...user, role: "editor" as const };
  });
  return { users: next, changed };
}

async function readUsers() {
  if (!hasSupabaseConfig()) {
    const stored = await readLocalJson<StoredUser[]>(usersFile, []);
    if (stored.length === 0) {
      const admin: StoredUser = {
        id: crypto.randomUUID(),
        username: ADMIN_USERNAME,
        name: "Administrador",
        email: "",
        role: "admin",
        passwordHash: hashPassword(cmsPassword()),
        createdAt: new Date().toISOString(),
      };
      await writeUsers([admin]);
      return [admin];
    }
    const { users, changed } = normalizeUsers(stored);
    if (changed) await writeUsers(users);
    return users;
  }
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("usuarios")
    .select("id, username, name, email, role, password_hash, created_at")
    .order("created_at", { ascending: true });
  fail(error, "Não foi possível ler os usuários.");

  let users = (data ?? []).map((row) => fromUserRow(row as UserRow));
  if (users.length === 0) {
    const admin: StoredUser = {
      id: crypto.randomUUID(),
      username: ADMIN_USERNAME,
      name: "Administrador",
      email: "",
      role: "admin",
      passwordHash: hashPassword(cmsPassword()),
      createdAt: new Date().toISOString(),
    };
    try {
      await writeUsers([admin]);
      return [admin];
    } catch (error) {
      const { data: again, error: readError } = await supabase
        .from("usuarios")
        .select("id, username, name, email, role, password_hash, created_at")
        .order("created_at", { ascending: true });
      fail(readError, "Não foi possível ler os usuários.");
      const existing = (again ?? []).map((row) => fromUserRow(row as UserRow));
      if (existing.length === 0) throw error;
      return existing;
    }
  }

  const normalized = normalizeUsers(users);
  if (normalized.changed) await writeUsers(normalized.users);
  return normalized.users;
}

async function writeUsers(users: StoredUser[]) {
  if (!hasSupabaseConfig()) {
    await writeLocalJson(usersFile, users);
    return;
  }
  const supabase = createAdminClient();
  const rows = users.map((user) => ({
    id: user.id,
    username: user.username,
    name: user.name,
    email: user.email,
    role: user.role,
    password_hash: user.passwordHash,
    created_at: user.createdAt,
  }));
  if (rows.length > 0) {
    const { error } = await supabase.from("usuarios").upsert(rows);
    fail(error, "Não foi possível salvar os usuários.");
  }
  const ids = users.map((user) => user.id);
  let query = supabase.from("usuarios").delete();
  query = ids.length > 0 ? query.not("id", "in", `(${ids.join(",")})`) : query.neq("id", "");
  const { error: deleteError } = await query;
  fail(deleteError, "Não foi possível atualizar os usuários.");
}

async function readRecoveries() {
  if (!hasSupabaseConfig()) {
    return readLocalJson<RecoveryRequest[]>(recoveriesFile, []);
  }
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("recuperacoes")
    .select("id, user_id, username, created_at, status")
    .order("created_at", { ascending: false });
  fail(error, "Não foi possível ler os pedidos de senha.");
  return (data ?? []).map((row) => fromRecoveryRow(row as RecoveryRow));
}

async function writeRecoveries(items: RecoveryRequest[]) {
  if (!hasSupabaseConfig()) {
    await writeLocalJson(recoveriesFile, items);
    return;
  }
  const supabase = createAdminClient();
  if (items.length > 0) {
    const { error } = await supabase.from("recuperacoes").upsert(
      items.map((item) => ({
        id: item.id,
        user_id: item.userId,
        username: item.username,
        created_at: item.createdAt,
        status: item.status,
      })),
    );
    fail(error, "Não foi possível salvar os pedidos de senha.");
  }
  const ids = items.map((item) => item.id);
  let query = supabase.from("recuperacoes").delete();
  query = ids.length > 0 ? query.not("id", "in", `(${ids.join(",")})`) : query.neq("id", "");
  const { error: deleteError } = await query;
  fail(deleteError, "Não foi possível atualizar os pedidos de senha.");
}

function normalizeUsername(value: string) {
  return value.trim().toLowerCase();
}

export async function listUsers() {
  const users = await readUsers();
  return users.map(publicUser);
}

export async function getUserById(id: string) {
  const users = await readUsers();
  const user = users.find((item) => item.id === id);
  return user ? publicUser(user) : null;
}

export async function authenticate(login: string, password: string) {
  const users = await readUsers();
  const key = normalizeUsername(login);
  const user = users.find(
    (item) =>
      normalizeUsername(item.username) === key ||
      (item.email && normalizeUsername(item.email) === key),
  );
  if (!user) return null;

  if (passwordMatches(password, user.passwordHash)) return publicUser(user);

  if (isAdminAccount(user) && password === cmsPassword()) {
    return publicUser(user);
  }

  return null;
}

export async function createUser(input: {
  username: string;
  name: string;
  email: string;
  role: UserRole;
  password: string;
}) {
  const users = await readUsers();
  const username = normalizeUsername(input.username);
  const email = input.email.trim().toLowerCase();
  const name = input.name.trim();
  const password = input.password;

  if (!username || !name) {
    throw new Error("Informe nome e usuário.");
  }
  if (password.length < 6) {
    throw new Error("A senha deve ter pelo menos 6 caracteres.");
  }
  if (username === ADMIN_USERNAME) {
    throw new Error("O usuário admin é reservado ao administrador.");
  }
  if (input.role === "admin") {
    throw new Error("Somente o usuário admin pode ser administrador.");
  }
  if (users.some((user) => normalizeUsername(user.username) === username)) {
    throw new Error("Esse usuário já existe.");
  }
  if (email && users.some((user) => user.email === email)) {
    throw new Error("Esse e-mail já está em uso.");
  }

  const user: StoredUser = {
    id: crypto.randomUUID(),
    username,
    name,
    email,
    role: "editor",
    passwordHash: hashPassword(password),
    createdAt: new Date().toISOString(),
  };
  users.push(user);
  await writeUsers(users);
  return publicUser(user);
}

export async function updateUser(
  id: string,
  input: {
    username?: string;
    name?: string;
    email?: string;
    role?: UserRole;
    password?: string;
  },
) {
  const users = await readUsers();
  const index = users.findIndex((user) => user.id === id);
  if (index < 0) throw new Error("Usuário não encontrado.");

  const current = users[index];
  const lockedAdmin = current.username === ADMIN_USERNAME;
  const username = lockedAdmin
    ? ADMIN_USERNAME
    : input.username
      ? normalizeUsername(input.username)
      : current.username;
  const email =
    input.email !== undefined ? input.email.trim().toLowerCase() : current.email;
  const name = input.name !== undefined ? input.name.trim() : current.name;
  const role: UserRole = lockedAdmin ? "admin" : "editor";

  if (!username || !name) throw new Error("Informe nome e usuário.");
  if (!lockedAdmin && username === ADMIN_USERNAME) {
    throw new Error("O usuário admin é reservado ao administrador.");
  }
  if (input.role === "admin" && !lockedAdmin) {
    throw new Error("Somente o usuário admin pode ser administrador.");
  }
  if (input.role === "editor" && lockedAdmin) {
    throw new Error("O usuário admin precisa continuar como administrador.");
  }
  if (
    users.some(
      (user) => user.id !== id && normalizeUsername(user.username) === username,
    )
  ) {
    throw new Error("Esse usuário já existe.");
  }
  if (email && users.some((user) => user.id !== id && user.email === email)) {
    throw new Error("Esse e-mail já está em uso.");
  }
  if (input.password !== undefined && input.password.length > 0 && input.password.length < 6) {
    throw new Error("A senha deve ter pelo menos 6 caracteres.");
  }

  users[index] = {
    ...current,
    username,
    name,
    email,
    role,
    passwordHash:
      input.password && input.password.length > 0
        ? hashPassword(input.password)
        : current.passwordHash,
  };
  await writeUsers(users);

  if (input.password && input.password.length > 0) {
    await resolveRecoveriesForUser(id);
  }

  return publicUser(users[index]);
}

export async function deleteUser(id: string, actorId: string) {
  const users = await readUsers();
  const user = users.find((item) => item.id === id);
  if (!user) throw new Error("Usuário não encontrado.");
  if (user.id === actorId) throw new Error("Você não pode remover a própria conta.");
  if (user.username === ADMIN_USERNAME) {
    throw new Error("O usuário admin não pode ser removido.");
  }
  await writeUsers(users.filter((item) => item.id !== id));
  const recoveries = await readRecoveries();
  await writeRecoveries(recoveries.filter((item) => item.userId !== id));
}

export async function requestRecovery(login: string) {
  const users = await readUsers();
  const key = normalizeUsername(login);
  const user = users.find(
    (item) =>
      normalizeUsername(item.username) === key ||
      (item.email && normalizeUsername(item.email) === key),
  );
  if (!user) return;

  const recoveries = await readRecoveries();
  const pending = recoveries.find(
    (item) => item.userId === user.id && item.status === "pendente",
  );
  if (pending) return;

  recoveries.unshift({
    id: crypto.randomUUID(),
    userId: user.id,
    username: user.username,
    createdAt: new Date().toISOString(),
    status: "pendente",
  });
  await writeRecoveries(recoveries);
}

export async function listRecoveries() {
  const recoveries = await readRecoveries();
  return recoveries.filter((item) => item.status === "pendente");
}

export async function resolveRecoveriesForUser(userId: string) {
  const recoveries = await readRecoveries();
  await writeRecoveries(
    recoveries.map((item) =>
      item.userId === userId ? { ...item, status: "resolvido" } : item,
    ),
  );
}
