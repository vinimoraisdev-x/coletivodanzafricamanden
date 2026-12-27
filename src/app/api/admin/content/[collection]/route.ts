import { NextResponse } from "next/server";
import { isLoggedIn } from "@/lib/auth";
import { getCollection, saveCollection } from "@/lib/content";
import { COLLECTIONS, type CollectionName } from "@/lib/types";

function isCollection(value: string): value is CollectionName {
  return (COLLECTIONS as readonly string[]).includes(value);
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ collection: string }> },
) {
  if (!(await isLoggedIn())) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }
  const { collection } = await params;
  if (!isCollection(collection)) {
    return NextResponse.json({ error: "Coleção inválida" }, { status: 400 });
  }
  const data = await getCollection(collection);
  return NextResponse.json(data);
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ collection: string }> },
) {
  if (!(await isLoggedIn())) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }
  const { collection } = await params;
  if (!isCollection(collection)) {
    return NextResponse.json({ error: "Coleção inválida" }, { status: 400 });
  }
  const data = await request.json();
  await saveCollection(collection, data);
  return NextResponse.json({ ok: true });
}
