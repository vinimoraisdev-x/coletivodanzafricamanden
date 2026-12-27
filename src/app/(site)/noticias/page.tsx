import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PageHero } from "@/components/PageHero";
import { getNoticias } from "@/lib/content";
import { formatDate } from "@/lib/format";

export const metadata: Metadata = { title: "Notícias" };

export default async function NoticiasPage() {
  const noticias = await getNoticias();

  return (
    <>
      <PageHero
        marksClassName="hero-noticias"
        forms={["tama"]}
        kicker="Jornal"
        title="O que o Mandén tem anunciado."
        text="Sínteses a partir da imprensa cultural pernambucana e das redes do coletivo."
      />
      <section className="mx-auto max-w-6xl px-5 py-16">
        <div className="grid gap-6 md:grid-cols-2">
          {noticias.map((item) => (
            <Link
              key={item.slug}
              href={`/noticias/${item.slug}`}
              className="overflow-hidden rounded-3xl bg-surface transition hover:bg-surface-hover"
            >
              <div className="relative aspect-[16/9] bg-night">
                <Image
                  src={item.image}
                  alt={item.imageAlt}
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 100vw, 50vw"
                />
              </div>
              <div className="p-7">
                <p className="text-xs uppercase tracking-[0.18em] text-clay">
                  {item.kicker} · {formatDate(item.date)}
                </p>
                <h2 className="font-display mt-2 text-3xl">{item.title}</h2>
                <p className="mt-3 text-ink/75">{item.summary}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
