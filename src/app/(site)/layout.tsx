import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { getEquipe, getSite } from "@/lib/content";

export const dynamic = "force-dynamic";

export default async function SiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [site, equipe] = await Promise.all([getSite(), getEquipe()]);

  return (
    <>
      <Header
        equipe={equipe.map((pessoa) => ({
          slug: pessoa.slug,
          name: pessoa.name,
        }))}
      />
      <main className="flex-1">{children}</main>
      <Footer site={site} />
    </>
  );
}
