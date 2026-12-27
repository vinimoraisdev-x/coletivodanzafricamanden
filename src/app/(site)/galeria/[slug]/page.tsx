import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { LightboxGallery } from "@/components/Lightbox";
import { PageHero } from "@/components/PageHero";
import { getAlbum, getAlbuns } from "@/lib/content";

export async function generateStaticParams() {
  const albuns = await getAlbuns();
  return albuns.map((album) => ({ slug: album.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const album = await getAlbum(slug);
  return { title: album?.title ?? "Álbum" };
}

export default async function AlbumPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const album = await getAlbum(slug);
  if (!album) notFound();

  return (
    <>
      <PageHero
        marksClassName="hero-album"
        forms={["djembe"]}
        kicker="Álbum"
        title={album.title}
        text={album.summary}
      />
      <section className="mx-auto max-w-6xl px-5 py-10">
        <Link
          href="/galeria"
          className="inline-flex items-center gap-2 text-sm uppercase tracking-[0.16em] text-clay"
        >
          <ArrowLeft size={16} /> Todos os álbuns
        </Link>
        <div className="mt-8">
          <LightboxGallery photos={album.photos} />
        </div>
      </section>
    </>
  );
}
