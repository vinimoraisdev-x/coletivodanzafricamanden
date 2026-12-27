import { createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";
import {
  getUserById,
  isAdminAccount,
  type PublicUser,
  type UserRole,
} from "@/lib/users";

const COOKIE = "danzafrica_cms";

export type SessionUser = PublicUser;

function secret() {
  return process.env.CMS_SECRET || "danzafrica-manden-local-secret";
}

export function cmsPassword() {
  return process.env.CMS_PASSWORD || "manden2025";
}

export function signSession(user: { id: string; role: UserRole }) {
  const exp = Date.now() + 7 * 24 * 60 * 60 * 1000;
  const payload = `${user.id}.${user.role}.${exp}`;
  const sig = createHmac("sha256", secret()).update(payload).digest("hex");
  return `${payload}.${sig}`;
}

function parseSession(token: string | undefined) {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 4) return null;
  const [id, role, exp, sig] = parts;
  if (role !== "admin" && role !== "editor") return null;
  const payload = `${id}.${role}.${exp}`;
  const expected = createHmac("sha256", secret()).update(payload).digest("hex");
  try {
    const a = Buffer.from(sig, "utf8");
    const b = Buffer.from(expected, "utf8");
    if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  } catch {
    return null;
  }
  if (Number(exp) < Date.now()) return null;
  return { id, role: role as UserRole };
}

export async function getSession(): Promise<SessionUser | null> {
  const jar = await cookies();
  const parsed = parseSession(jar.get(COOKIE)?.value);
  if (!parsed) return null;
  const user = await getUserById(parsed.id);
  if (!user || user.role !== parsed.role) return null;
  return user;
}

export async function isLoggedIn() {
  return Boolean(await getSession());
}

export async function isAdmin() {
  const session = await getSession();
  return Boolean(session && isAdminAccount(session));
}

export function sessionCookieName() {
  return COOKIE;
}
