import { redirect } from "next/navigation";
import { LoginForm } from "@/components/admin/LoginForm";
import { isLoggedIn } from "@/lib/auth";

export default async function AdminLoginPage() {
  if (await isLoggedIn()) redirect("/admin");
  return <LoginForm />;
}
