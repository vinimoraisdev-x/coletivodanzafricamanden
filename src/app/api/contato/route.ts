import { NextResponse } from "next/server";
import { addMessage } from "@/lib/content";

export async function POST(request: Request) {
  const body = await request.json();
  if (!body.name || !body.email || !body.subject || !body.body) {
    return NextResponse.json({ error: "Campos obrigatórios" }, { status: 400 });
  }
  await addMessage({
    name: String(body.name),
    email: String(body.email),
    subject: String(body.subject),
    body: String(body.body),
  });
  return NextResponse.json({ ok: true });
}
