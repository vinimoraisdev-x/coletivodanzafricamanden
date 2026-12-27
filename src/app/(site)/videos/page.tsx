import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/PageHero";
import { VideoGallery } from "@/components/VideoGallery";
import { getVideos } from "@/lib/content";

export const metadata: Metadata = { title: "Vídeos" };

export default async function VideosPage({
  searchParams,
}: {
  searchParams: Promise<{ selecao?: string }>;
}) {
  const { selecao } = await searchParams;
  const all = await getVideos();
  const wanted = selecao?.split(",").map((item) => item.trim()).filter(Boolean) ?? [];
  const videos = wanted.length
    ? all.filter((video) => wanted.includes(video.slug))
    : all;

  return (
    <>
      <PageHero
        marksClassName="hero-videos"
        forms={["flautas"]}
        kicker="Audiovisual"
        title={wanted.length ? "Vídeos da formação" : "Galeria de vídeos"}
        text={
          wanted.length
            ? "Os vídeos ligados a esta formação. A galeria completa continua disponível."
            : "Oficinas, lives, vídeo-aulas e ações territoriais. Adicione ou troque URLs pelo CMS."
        }
      />
      <section className="mx-auto max-w-6xl px-5 py-16">
        {wanted.length ? (
          <p className="mb-8">
            <Link href="/videos" className="text-sm uppercase tracking-[0.16em] text-clay">
              Ver todos os vídeos
            </Link>
          </p>
        ) : null}
        <VideoGallery videos={videos} />
      </section>
    </>
  );
}
