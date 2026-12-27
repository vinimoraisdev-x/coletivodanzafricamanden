import type { Metadata } from "next";
import { PageHero } from "@/components/PageHero";

export const metadata: Metadata = { title: "Tradição Malinke" };

export default function TradicaoPage() {
  return (
    <>
      <PageHero
        marksClassName="hero-tradicao"
        forms={["balafon", "balafon-frontal"]}
        kicker="Cultura Mandé"
        title="Malinke: povo, língua e pulso."
        text="A tradição Malinke reúne crença, dança, história, língua, música, ritual e vida social. É diversa, viva e atravessa o Atlântico."
      />
      <section className="mx-auto grid max-w-6xl gap-10 px-5 py-16 lg:grid-cols-2">
        <article className="tradicao-card-night rounded-3xl bg-night p-8 text-bone md:p-10">
          <p className="kicker text-gold">Oeste da África</p>
          <h2 className="font-display mt-3 text-3xl">O Mandén</h2>
          <p className="mt-4 leading-relaxed text-bone/80">
            Mandén (ou Mande) nomeia o espaço histórico e cultural ligado ao
            Império do Mali e aos povos de línguas mandé — Malinke, Bamana,
            Soninke (Maraka), Dioula e outros. Da savana ao litoral, festa,
            trabalho e iniciação se organizam com tambor, canto e dança.
          </p>
          <p className="mt-4 leading-relaxed text-bone/80">
            O djembe — cuja etimologia bambara é lembrada como{" "}
            <em>Anke djé, anke bé</em>, “que todas e todos se reúnam em paz” —
            conversa com os dunun: dununba (força/pai), sangban (coração) e
            kenkeni (tempero). Há ainda krin, balafon, kora e a palavra dos
            jeliw.
          </p>
        </article>
        <article className="rounded-3xl bg-surface p-8 md:p-10">
          <p className="kicker">Guiné, 1958</p>
          <h2 className="font-display mt-3 text-3xl">A cultura que viajou</h2>
          <p className="mt-4 leading-relaxed text-ink/80">
            Com a independência da Guiné, Sékou Touré e Fodéba Keïta
            estruturaram os Ballets Africains e, depois, companhias como o
            Ballet Djoliba. Ritmos de aldeia foram ensaiados para o palco e
            saíram em tournée — vetor decisivo da presença mandinga no mundo.
          </p>
          <p className="mt-4 leading-relaxed text-ink/80">
            Fadouba Oularé, Famoudou Konaté e Mamady Keïta são elos dessa
            cadeia. Soungalo Coulibaly, do Mali, mostra que o Mandén não é um
            passaporte: é uma geografia de saberes.
          </p>
        </article>
        <article className="rounded-3xl border border-dust/40 p-8 md:p-10 lg:col-span-2">
          <p className="kicker">Pernambuco</p>
          <h2 className="font-display mt-3 text-3xl">
            Recife, Olinda e a identidade negra
          </h2>
          <p className="mt-4 max-w-3xl leading-relaxed text-ink/80">
            O Nordeste já é território de matrizes africanas. O Mandén não
            chega a Pernambuco como novidade absoluta: chega como mais uma
            linha de memória, técnica e festa. No Muafro, o estudo dos
            tambores se encontra com o acervo afro-brasileiro. No Coque, vira
            presença. No Varadouro, vira espetáculo gratuito.
          </p>
          <p className="mt-4 max-w-3xl leading-relaxed text-ink/80">
            O coletivo afirma: cria-se um espaço de encontro e transformação,
            de resistência da cultura negra e de coletividade — juntando a
            diversidade da arte às memórias das raízes ancestrais africanas.
          </p>
        </article>
      </section>
    </>
  );
}
