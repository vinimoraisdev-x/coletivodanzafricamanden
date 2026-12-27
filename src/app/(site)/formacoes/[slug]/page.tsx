import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { LightboxGallery } from "@/components/Lightbox";
import { PageHero } from "@/components/PageHero";
import { getAlbum, getFormacao, getFormacoes } from "@/lib/content";
import { formationSchedule } from "@/lib/formations";

export async function generateStaticParams() {
  const formacoes = await getFormacoes();
  return formacoes.map((item) => ({ slug: item.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const item = await getFormacao(slug);
  return { title: item?.title ?? "Formação" };
}

export default async function FormacaoPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const item = await getFormacao(slug);
  if (!item) notFound();

  const album = item.album ? await getAlbum(item.album) : undefined;
  const schedule = formationSchedule(item);

  return (
    <>
      <PageHero
        marksClassName="hero-formacoes"
        forms={["dunun", "djembe"]}
        kicker={`${item.mode} · ${item.year}`}
        title={item.title}
      />
      <article className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-5 sm:py-12">
        <Link
          href="/formacoes"
          className="inline-flex items-center gap-2 text-sm uppercase tracking-[0.16em] text-clay"
        >
          <ArrowLeft size={16} /> Formações
        </Link>

        <section className="formacao-card mt-8">
          <p className="formacao-card-label">Nome</p>
          <h2 className="formacao-card-title">{item.title}</h2>
          <dl className="formacao-card-meta">
            <div>
              <dt>Data</dt>
              <dd>{schedule.date}</dd>
            </div>
            <div>
              <dt>Horário</dt>
              <dd>{schedule.time}</dd>
            </div>
            <div>
              <dt>Local</dt>
              <dd>{item.place}</dd>
            </div>
          </dl>
          <p className="formacao-card-summary">{item.summary}</p>
        </section>

        {album ? (
          <section className="mt-12">
            <p className="kicker">Álbum</p>
            <h2 className="font-display mt-3 text-3xl">{album.title}</h2>
            <div className="mt-8">
              <LightboxGallery photos={album.photos} />
            </div>
          </section>
        ) : null}

        {item.videos?.length ? (
          <p className="mt-10">
            <Link
              href={`/videos?selecao=${item.videos.join(",")}`}
              className="inline-flex rounded-full border border-clay/40 px-5 py-2 text-sm uppercase tracking-[0.16em] text-clay"
            >
              Vídeos
            </Link>
          </p>
        ) : null}
      </article>
    </>
  );
}
