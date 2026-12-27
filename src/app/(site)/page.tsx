import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { AgendaCard } from "@/components/AgendaCard";
import { HeroCarousel, type HeroSlide } from "@/components/HeroCarousel";
import { ReleaseMarks } from "@/components/PageHero";
import { VideoGallery } from "@/components/VideoGallery";
import { getAlbuns, getEventos, getSite, getVideos } from "@/lib/content";
import { mediaUrl } from "@/lib/media";

const homeSlides: HeroSlide[] = [
  {
    src: mediaUrl("/media/espetaculo/foto-danzafrica.webp"),
    alt: "Coletivo DanzÁfrica Mandén",
    objectPosition: "center 42%",
  },
  {
    src: mediaUrl("/media/galeria/formacao-corpo-de-danca-2023/formacao-midia.webp"),
    alt: "Turma da formação de corpo de dança no Muafro, 2023",
    objectPosition: "center 48%",
  },
  {
    src: mediaUrl("/media/galeria/aula-show-monsenhor-2025/aula-2.webp"),
    alt: "Elenco da aula-show",
    objectPosition: "center 38%",
  },
  {
    src: mediaUrl("/media/galeria/oficinas-muafro-2025/oficinas-danca.webp"),
    alt: "Oficina de dança no Muafro, 2025",
    objectPosition: "center 46%",
  },
  {
    src: mediaUrl("/media/galeria/oficinas-muafro-2025/oficinas-percussao.webp"),
    alt: "Oficina de percussão no Muafro, 2025",
    objectPosition: "center 42%",
  },
  {
    src: mediaUrl("/media/galeria/curso-djembe-dunun-2024/ensaio-2024-a.webp"),
    alt: "Turma do curso de percussão em 2024",
    objectPosition: "center 40%",
  },
  {
    src: mediaUrl("/media/galeria/oficina-ogunja-2025/ogunja.webp"),
    alt: "Oficina de dança afro na sede do Afoxé Omô Nilê Ogunjá",
    objectPosition: "center 36%",
  },
  {
    src: mediaUrl("/media/galeria/integracao-bacnare-erick-jamal/2026-10-04-03.webp"),
    alt: "Dança no encontro com Bacnaré e Erick Jamal, 4 de outubro de 2026",
    objectPosition: "center 38%",
  },
  {
    src: mediaUrl("/media/galeria/oficina-semana-museus-2023/certificado-foto.webp"),
    alt: "Oficina no Muafro durante a Semana Nacional de Museus",
    objectPosition: "center 52%",
  },
];

export default async function Home() {
  const [site, eventos, albuns, videos] = await Promise.all([
    getSite(),
    getEventos(),
    getAlbuns(),
    getVideos(),
  ]);
  const upcoming = eventos.filter((item) => item.status !== "realizado").slice(0, 3);
  const homeAlbums = albuns.slice(0, 3);
  const homeVideos = videos.slice(0, 3);

  return (
    <div>
      <section className="hero-field grain relative flex min-h-[calc(100svh-5.25rem)] flex-col overflow-hidden">
        <ReleaseMarks forms={["dununs", "djembe"]} className="hero-marks hero-home" />
        <div className="relative z-10 mx-auto flex w-full max-w-[90rem] flex-1 flex-col justify-center gap-8 px-4 py-8 sm:px-6 md:gap-10 md:px-8 lg:flex-row lg:items-center lg:gap-12 lg:py-10">
          <div className="w-full shrink-0 lg:max-w-md xl:max-w-lg">
            <Image
              src="/brand/logo-retangular-branco.webp"
              alt={site.name}
              width={420}
              height={140}
              className="logo-swap h-14 w-auto object-contain md:h-16"
              priority
            />
            <p className="kicker hero-home-kicker mt-8">{site.heroKicker}</p>
            <h1 className="font-display mt-4 max-w-md text-2xl leading-snug md:text-3xl">
              {site.heroText}
            </h1>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/espetaculo"
                className="rounded-full bg-clay px-6 py-3 text-sm uppercase tracking-[0.16em] text-bone"
              >
                O espetáculo
              </Link>
              <Link
                href="/galeria"
                className="hero-home-gallery rounded-full border px-6 py-3 text-sm uppercase tracking-[0.16em]"
              >
                Galeria
              </Link>
            </div>
          </div>
          <div className="hero-home-photo relative aspect-[16/10] w-full overflow-hidden rounded-[1.75rem] border sm:aspect-[2/1] lg:aspect-auto lg:h-[min(70vh,calc(100svh-9rem))] lg:min-h-[18rem] lg:flex-1">
            <Image
              src={mediaUrl("/media/espetaculo/foto-danzafrica.webp")}
              alt="Coletivo DanzÁfrica Mandén"
              fill
              className="object-cover object-[center_42%]"
              sizes="(max-width: 1024px) 100vw, 62vw"
              loading="eager"
              fetchPriority="high"
            />
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-8 px-5 py-16 md:grid-cols-3">
        {[
          {
            title: "Dança",
            text: "O corpo como arquivo da tradição Malinke: peso, voo, cortejo e festa, em formação contínua.",
          },
          {
            title: "Percussão",
            text: "Kenkeni, sangban e dununba sustentam a orquestra; o djembe fala. Ritmos tocados em coletivo.",
          },
          {
            title: "Canto",
            text: "Oralidade, língua e voz. O Mandén se transmite pela palavra.",
          },
        ].map((item) => (
          <article key={item.title} className="border-l border-clay/40 pl-5">
            <p className="kicker">{item.title}</p>
            <p className="mt-4 text-[1.05rem] leading-relaxed text-ink/80">
              {item.text}
            </p>
          </article>
        ))}
      </section>

      <section className="home-espetaculo">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-20 lg:grid-cols-2">
          <HeroCarousel
            className="aspect-[4/5] w-full"
            sizes="(max-width: 1024px) 100vw, 50vw"
            slides={homeSlides}
          />
          <div>
            <p className="kicker">Mandén · Malinke · Pernambuco</p>
            <h2 className="font-display mt-4 text-4xl md:text-5xl">
              Um eixo entre a Guiné, o Mali e o Recife.
            </h2>
            <p className="mt-6 text-lg leading-relaxed text-bone/80">
              {site.aboutShort}
            </p>
            <p className="font-oblique mt-6 text-2xl text-gold-soft">
              “{site.quote}”
            </p>
            <Link
              href="/sobre"
              className="mt-8 inline-flex items-center gap-2 text-sm uppercase tracking-[0.16em] text-gold"
            >
              Conheça o coletivo <ArrowUpRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {homeAlbums.length ? (
        <section className="mx-auto max-w-6xl px-5 py-20">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="kicker">Galeria</p>
              <h2 className="font-display mt-3 text-4xl">Álbuns</h2>
            </div>
            <Link
              href="/galeria"
              className="text-sm uppercase tracking-[0.16em] text-clay"
            >
              Ver álbuns
            </Link>
          </div>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {homeAlbums.map((album) => (
              <Link
                key={album.id}
                href={`/galeria/${album.slug}`}
                className="group flex h-full flex-col overflow-hidden rounded-3xl bg-surface"
              >
                <div className="relative aspect-[4/5] bg-night">
                  <Image
                    src={album.cover}
                    alt={album.title}
                    fill
                    className="object-cover transition duration-500 group-hover:scale-105"
                    sizes="(max-width: 768px) 100vw, 33vw"
                  />
                </div>
                <div className="flex w-full flex-1 flex-col p-5">
                  <p className="text-xs uppercase tracking-[0.16em] text-clay">
                    {album.photos.length === 1
                      ? "1 foto"
                      : `${album.photos.length} fotos`}
                  </p>
                  <h3 className="font-display mt-2 line-clamp-2 w-full text-xl leading-tight">
                    {album.title}
                  </h3>
                </div>
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      {homeVideos.length ? (
        <section className="home-videos py-20">
          <div className="mx-auto max-w-6xl px-5">
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="kicker">Audiovisual</p>
                <h2 className="font-display mt-3 text-4xl">Vídeos</h2>
              </div>
              <Link
                href="/videos"
                className="text-sm uppercase tracking-[0.16em] text-gold"
              >
                Ver vídeos
              </Link>
            </div>
            <div className="mt-10">
              <VideoGallery videos={homeVideos} />
            </div>
          </div>
        </section>
      ) : null}

      <section className="bg-surface py-20">
        <div className="mx-auto max-w-6xl px-5">
          <p className="kicker">Agenda</p>
          <h2 className="font-display mt-3 text-4xl">Próximos encontros</h2>
          <div className="mt-10 grid gap-4">
            {upcoming.map((evento) => (
              <AgendaCard key={evento.slug} evento={evento} compact />
            ))}
          </div>
          <div className="mt-8">
            <Link
              href="/agenda"
              className="text-sm uppercase tracking-[0.16em] text-clay"
            >
              Ver agenda
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
