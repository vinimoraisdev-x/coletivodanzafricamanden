import { redirect } from "next/navigation";
import { UserManager } from "@/components/admin/UserManager";
import { getSession } from "@/lib/auth";

export default async function AdminUsersPage() {
  const session = await getSession();
  if (!session) redirect("/admin/login");
  if (session.role !== "admin") redirect("/admin");
  return <UserManager currentUserId={session.id} />;
}
