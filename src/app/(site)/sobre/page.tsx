import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PageHero } from "@/components/PageHero";
import { getEquipe } from "@/lib/content";

export const metadata: Metadata = { title: "O coletivo" };

export default async function SobrePage() {
  const equipe = await getEquipe();

  return (
    <>
      <PageHero
        marksClassName="hero-sobre"
        forms={["djembes"]}
        dancer
        kicker="Linha do tempo"
        title="Dançar para lembrar. Tocar para reconectar."
        text="O DanzÁfrica Mandén é um coletivo de expansão da dança, percussão e cultura do oeste africano, enraizado em Recife e Olinda."
      />
      <section className="mx-auto max-w-3xl px-5 py-16">
        <div className="space-y-8 text-lg leading-relaxed text-ink/80">
          <p>
            O coletivo surge em 2018 para promover a dança e a percussão africana a
            partir do encontro entre integrantes remanescentes do DanzÁfro
            (grupo de Foz do Iguaçu) e o Fankani Grupo, coletivo de percussão de
            Olinda. Com o intuito de compartilhar a cultura mandingue da África
            Oeste com a comunidade de Olinda e região, reúne percussionistas e
            dançarinas estudantes dessa tradição.
          </p>
          <p>
            Os instrumentos kenkeni, sangban e dununba são as bases principais
            para que os djembes formem sua orquestra. O grupo se populariza em
            Pernambuco por ser um dos poucos no estado a estudar e promover a
            prática contínua desses saberes. Desenvolve oficinas de percussão e dança africana mandén e se apresenta em eventos,
            festivais e shows em Olinda, Recife e outras regiões.
          </p>
          <p>
            O coletivo é formado por dez integrantes. Na dança: Juliana Zacarias, Darana Costa, Ewelinny Correia,
            Obailê Santana e Maria Odara Canuto. Na percussão: Isaac Souza, Tito Farias, Vinicius Morais, Bruno Victor
            e Guilherme Cavalcanti. A pesquisa é de Juliana Zacarias. A idealização e a instrução são de Juliana
            Zacarias, Vinicius Morais, Tito Farias, Isaac Souza e Bruno Victor.
          </p>
          <p>
            O coletivo se apresenta a partir do entendimento do corpo enquanto ancestralidade, identidade e
            autonomia, transportando como base os conhecimentos artísticos-culturais descendentes dos povos
            malinkés, pertencentes ao oeste africano, vindos do antigo Império do Mali. Essa mediação transcultural
            considera os diferentes contextos, ações e projeções culturais que se apresentam como expressões
            amefricanas. Para isso, faz-se indispensável a relação entre o corpo e a extensão histórica, com discussões
            e movimentos que aproximam os sujeitos da dança, da percussão e do canto africano.
          </p>
          <p>
            Em 2023 veio a primeira formação de corpo de dança no Muafro. Em
            2025, o espetáculo estreou em Olinda, com incentivo da PNAB / MinC e
            do Governo de Pernambuco.
          </p>
        </div>
        <p className="mt-10">
          <a
            href="/release/DanzAfrica-Manden-Release-Artistico.pdf"
            target="_blank"
            rel="noreferrer"
            className="inline-flex rounded-full bg-clay px-6 py-3 text-sm uppercase tracking-[0.16em] text-bone"
          >
            Abrir release em PDF
          </a>
        </p>
      </section>
      <section className="bg-surface py-16">
        <div className="mx-auto max-w-6xl px-5">
          <p className="kicker">Núcleo</p>
          <h2 className="font-display mt-3 text-4xl">Quem sustenta o Danz'África Mandén</h2>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
            {equipe.map((pessoa) => (
              <Link
                key={pessoa.slug}
                href={`/sobre/${pessoa.slug}`}
                className="group overflow-hidden rounded-3xl bg-paper transition hover:-translate-y-1"
              >
                <div className="relative aspect-[4/5] bg-night">
                  <Image
                    src={pessoa.photo}
                    alt=""
                    fill
                    className="object-cover object-top transition duration-500 group-hover:scale-105"
                    sizes="(max-width: 640px) 100vw, 20vw"
                  />
                </div>
                <div className="p-4">
                  <h3 className="font-display text-xl leading-tight">
                    {pessoa.name}
                  </h3>
                  <p className="mt-2 text-[0.68rem] uppercase tracking-[0.14em] text-clay">
                    {pessoa.role}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
