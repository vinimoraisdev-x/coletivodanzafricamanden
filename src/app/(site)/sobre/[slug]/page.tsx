import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ReleaseMarks } from "@/components/PageHero";
import { SocialLinks } from "@/components/SocialLinks";
import { getEquipe, getPessoa } from "@/lib/content";
import { renderMarkdown } from "@/lib/markdown";

const percussionForms: Record<string, string> = {
  "guilherme-cavalcanti": "djembe",
  "isaac-souza": "djembe",
  "bruno-victor": "djembe",
  "vinicius-morais": "dununs",
  "tito-farias": "dunun",
};

export async function generateStaticParams() {
  const equipe = await getEquipe();
  return equipe.map((pessoa) => ({ slug: pessoa.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const pessoa = await getPessoa(slug);
  return { title: pessoa?.name ?? "Integrante" };
}

export default async function PessoaPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const pessoa = await getPessoa(slug);
  if (!pessoa) notFound();

  const isDance = pessoa.role.toLocaleLowerCase("pt-BR").includes("dança");
  const percussionForm = percussionForms[pessoa.slug];

  return (
    <section className={`relative overflow-hidden${isDance ? " member-dance" : ""}`}>
      {isDance ? (
        <div className="release-marks member-marks" aria-hidden="true">
          <img
            src="/brand/dancarina-amarelo.webp"
            alt=""
            className="mark mark-dancer dancer-orange"
          />
          <img
            src="/brand/dancarina-marrom.fw.webp"
            alt=""
            className="mark mark-dancer dancer-brown"
          />
        </div>
      ) : percussionForm ? (
        <ReleaseMarks forms={[percussionForm]} className="member-marks" />
      ) : null}
    <article className="relative z-10 mx-auto grid max-w-6xl gap-10 px-5 py-14 lg:grid-cols-[0.82fr_1.18fr] lg:items-start">
      <div className="relative aspect-[3/4] overflow-hidden rounded-[2rem] bg-night">
        <Image
          src={pessoa.photo}
          alt={pessoa.name}
          fill
          priority
          className="object-cover object-top"
          sizes="(max-width: 1024px) 100vw, 40vw"
        />
      </div>
      <div>
        <p className="kicker">{pessoa.role}</p>
        <h1 className="font-display mt-3 text-4xl md:text-5xl">{pessoa.name}</h1>
        <div className="mt-8">{renderMarkdown(pessoa.release)}</div>
        {pessoa.socials.length ? (
          <div className="mt-8">
            <SocialLinks
              links={pessoa.socials.map((social) => ({
                ...social,
                label: `${social.label} de ${pessoa.name}`,
              }))}
            />
          </div>
        ) : null}
        <p className="mt-10">
          <Link
            href="/sobre"
            className="text-sm uppercase tracking-[0.16em] text-clay"
          >
            ← O coletivo
          </Link>
        </p>
      </div>
    </article>
    </section>
  );
}
