import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PageHero } from "@/components/PageHero";
import { getAlbuns, getFormacoes } from "@/lib/content";
import { formationPhoto } from "@/lib/formations";

export const metadata: Metadata = { title: "Formações" };

export default async function FormacoesPage() {
  const [formacoes, albuns] = await Promise.all([getFormacoes(), getAlbuns()]);
  const albums = new Map(albuns.map((album) => [album.slug, album]));

  return (
    <>
      <PageHero
        marksClassName="hero-formacoes"
        forms={["dunun", "djembe"]}
        kicker="Estudo e partilha"
        title="Oficinas, aulas e corpo de dança."
        text="As formações do coletivo, do release artístico: cursos, oficinas, aulas e a formação de corpo de dança."
      />
      <section className="mx-auto max-w-6xl px-5 py-16">
        <div className="grid gap-6 md:grid-cols-2">
          {formacoes.map((item) => {
            const album = item.album ? albums.get(item.album) : undefined;
            const photo = album ? formationPhoto(album, item.cover) : undefined;

            return (
              <Link
                key={item.slug}
                href={`/formacoes/${item.slug}`}
                className="group overflow-hidden rounded-3xl bg-surface transition hover:bg-surface-hover"
              >
                {photo ? (
                  <div className="relative aspect-[7/5] bg-night">
                    <Image
                      src={photo.src}
                      alt={photo.alt}
                      fill
                      className="object-cover transition duration-500 group-hover:scale-105"
                      sizes="(max-width: 768px) 100vw, 50vw"
                    />
                  </div>
                ) : null}
                <div className="p-7">
                  <p className="text-xs uppercase tracking-[0.18em] text-clay">
                    {item.year} · {item.mode}
                  </p>
                  <h2 className="font-display mt-2 text-3xl">{item.title}</h2>
                  <p className="mt-3 text-ink/75">{item.summary}</p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    </>
  );
}
