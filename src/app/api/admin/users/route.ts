import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { createUser, listRecoveries, listUsers } from "@/lib/users";

export async function GET() {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }
  const [users, recoveries] = await Promise.all([listUsers(), listRecoveries()]);
  return NextResponse.json({ users, recoveries });
}

export async function POST(request: Request) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }
  try {
    const body = await request.json();
    const user = await createUser({
      username: String(body.username ?? ""),
      name: String(body.name ?? ""),
      email: String(body.email ?? ""),
      role: body.role === "admin" ? "admin" : "editor",
      password: String(body.password ?? ""),
    });
    return NextResponse.json({ user });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Não foi possível criar o usuário.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
