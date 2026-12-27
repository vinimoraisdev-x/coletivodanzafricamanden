import { notFound, redirect } from "next/navigation";
import { CollectionEditor } from "@/components/admin/CollectionEditor";
import { isLoggedIn } from "@/lib/auth";
import { COLLECTIONS, type CollectionName } from "@/lib/types";

export default async function AdminCollectionPage({
  params,
}: {
  params: Promise<{ collection: string }>;
}) {
  if (!(await isLoggedIn())) redirect("/admin/login");
  const { collection } = await params;
  if (!(COLLECTIONS as readonly string[]).includes(collection)) notFound();

  return <CollectionEditor collection={collection as CollectionName} />;
}
