import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PageHero } from "@/components/PageHero";
import { getAlbuns } from "@/lib/content";
import { withSoftHyphens } from "@/lib/hyphenate";

export const metadata: Metadata = { title: "Galeria" };

export default async function GaleriaPage() {
  const albuns = await getAlbuns();

  return (
    <>
      <PageHero
        marksClassName="hero-galeria"
        forms={["balafon-lateral"]}
        kicker="Imagens"
        title="Galeria de Fotos"
        text="Álbuns das formações, do espetáculo e das publicações do Instagram @danzafrica. Clique em um álbum para ampliar cada foto."
      />
      <section className="mx-auto max-w-6xl px-5 py-16">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {albuns.map((album) => (
            <Link
              key={album.id}
              href={`/galeria/${album.slug}`}
              className="group flex h-full flex-col overflow-hidden rounded-3xl border border-dust/40 bg-paper transition hover:-translate-y-1"
            >
              <div className="relative aspect-[7/5] bg-night">
                <Image
                  src={album.cover}
                  alt={album.title}
                  fill
                  className="object-cover transition duration-500 group-hover:scale-105"
                  sizes="(max-width: 768px) 100vw, 33vw"
                />
              </div>
              <div className="flex w-full flex-1 flex-col p-6">
                <p className="text-xs uppercase tracking-[0.16em] text-clay">
                  {album.photos.length === 1
                    ? "1 foto"
                    : `${album.photos.length} fotos`}
                </p>
                <h2 className="font-display mt-2 line-clamp-2 w-full text-2xl leading-tight">
                  {album.title}
                </h2>
                <p className="mt-3 line-clamp-3 w-full text-justify text-sm leading-relaxed hyphens-manual text-ink/70">
                  {withSoftHyphens(album.summary)}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
