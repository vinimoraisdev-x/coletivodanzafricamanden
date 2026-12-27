import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHero } from "@/components/PageHero";
import { getNoticia, getNoticias } from "@/lib/content";
import { formatDate } from "@/lib/format";
import { noticiaMarks } from "@/lib/forms";
import { renderMarkdown } from "@/lib/markdown";

export async function generateStaticParams() {
  const noticias = await getNoticias();
  return noticias.map((item) => ({ slug: item.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const item = await getNoticia(slug);
  return { title: item?.title ?? "Notícia" };
}

export default async function NoticiaPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const item = await getNoticia(slug);
  if (!item) notFound();

  return (
    <>
      <PageHero
        marksClassName="hero-noticia"
        marks={noticiaMarks(item)}
        kicker={`${item.kicker} · ${formatDate(item.date)}`}
        title={item.title}
        text={item.summary}
      />
      <article className="mx-auto max-w-3xl px-5 py-16">
        <div className="relative mb-10 aspect-[16/9] overflow-hidden rounded-[2rem] bg-night">
          <Image
            src={item.image}
            alt={item.imageAlt}
            fill
            className="object-cover"
            sizes="(max-width: 768px) 100vw, 48rem"
            priority
          />
        </div>
        {renderMarkdown(item.body)}
        <p className="mt-12">
          <Link href="/noticias" className="text-sm uppercase tracking-[0.16em] text-clay">
            ← Notícias
          </Link>
        </p>
      </article>
    </>
  );
}
