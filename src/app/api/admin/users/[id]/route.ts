import { NextResponse } from "next/server";
import { getSession, isAdmin } from "@/lib/auth";
import { deleteUser, updateUser, type UserRole } from "@/lib/users";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }
  try {
    const { id } = await params;
    const body = await request.json();
    const user = await updateUser(id, {
      username: body.username !== undefined ? String(body.username) : undefined,
      name: body.name !== undefined ? String(body.name) : undefined,
      email: body.email !== undefined ? String(body.email) : undefined,
      role:
        body.role === "admin" || body.role === "editor"
          ? (body.role as UserRole)
          : undefined,
      password: body.password !== undefined ? String(body.password) : undefined,
    });
    return NextResponse.json({ user });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Não foi possível atualizar o usuário.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await getSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }
  try {
    const { id } = await params;
    await deleteUser(id, session.id);
    return NextResponse.json({ ok: true });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Não foi possível remover o usuário.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
