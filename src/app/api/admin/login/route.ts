import { NextResponse } from "next/server";
import { sessionCookieName, signSession } from "@/lib/auth";
import { authenticate } from "@/lib/users";

export async function POST(request: Request) {
  const body = await request.json();
  const login = String(body.username ?? body.login ?? "");
  const password = String(body.password ?? "");
  const user = await authenticate(login, password);
  if (!user) {
    return NextResponse.json({ error: "Senha inválida" }, { status: 401 });
  }
  const response = NextResponse.json({ ok: true, role: user.role });
  response.cookies.set(sessionCookieName(), signSession(user), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
  return response;
}
