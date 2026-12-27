import { NextResponse } from "next/server";
import { requestRecovery } from "@/lib/users";

export async function POST(request: Request) {
  const body = await request.json();
  const login = String(body.username ?? body.login ?? "").trim();
  if (!login) {
    return NextResponse.json({ error: "Informe o usuário ou o e-mail." }, { status: 400 });
  }
  await requestRecovery(login);
  return NextResponse.json({
    ok: true,
    message:
      "Se o usuário existir, o pedido foi enviado ao administrador para redefinir a senha.",
  });
}
