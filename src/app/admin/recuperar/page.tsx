import { redirect } from "next/navigation";
import { RecoverForm } from "@/components/admin/RecoverForm";
import { isLoggedIn } from "@/lib/auth";

export default async function AdminRecoverPage() {
  if (await isLoggedIn()) redirect("/admin");
  return <RecoverForm />;
}
