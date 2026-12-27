import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PageHero } from "@/components/PageHero";
import { Roteiro } from "@/components/Roteiro";
import { getAlbum, getRitmos } from "@/lib/content";
import { mediaUrl } from "@/lib/media";

export const metadata: Metadata = { title: "Espetáculo" };

export default async function EspetaculoPage() {
  const [ritmos, album] = await Promise.all([
    getRitmos(),
    getAlbum("espetaculo-uma-historia-de-encontros"),
  ]);

  return (
    <>
      <PageHero
        marksClassName="hero-espetaculo"
        forms={["dununs"]}
        dancer
        kicker="Show-espetáculo"
        title="Uma História de Encontros"
        text="Dança, percussão e canto para apresentar a tradição Malinke e contar as conquistas coletivas do DanzÁfrica Mandén."
      />
      <section className="mx-auto grid max-w-6xl gap-10 px-5 py-16 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="relative aspect-[3/4] overflow-hidden rounded-[2rem]">
          <Image
            src={mediaUrl("/media/espetaculo/cartaz-a3.webp")}
            alt="Cartaz do espetáculo"
            fill
            className="object-cover"
            sizes="(max-width: 1024px) 100vw, 40vw"
          />
        </div>
        <div className="text-lg leading-relaxed text-ink/80">
          <p>
            Estreia em 8 de agosto de 2025, às 19h, no Teatro Fernando Santa
            Cruz, Mercado Eufrásio Barbosa, Varadouro, Olinda. Entrada gratuita,
            com retirada de ingressos uma hora antes, na bilheteria. Incentivo
            da Política Nacional Aldir Blanc (PNAB), Ministério da Cultura e
            Governo de Pernambuco.
          </p>
          <p className="mt-6">
            O show-espetáculo apresenta e celebra a tradição cultural Malinke,
            originária do Mali. Essa tradição reúne crença, dança, história,
            língua, música, ritual e vida social, e chega ao Brasil pela
            oralidade de mestras e mestres da África Ocidental. O roteiro se
            organiza em dez atos, na sequência Sofa, Sinte, Kono, Yankadi,
            Soko, Mane, Maraka, Kuku, Konowulen e Djole.
          </p>
          <p className="mt-6">
            A musicalidade se apoia em instrumentos como o djembe e o krin. A
            dança Moribayassa tem destaque. O coletivo afirma: “O corpo dança,
            o tambor chama e a ancestralidade pulsa. Cada ritmo, cada passo,
            cada toque no tambor une gerações.”
          </p>
          <p className="mt-6">
            Coreógrafa e dançarina: Juliana Zacarias. Dança: Darana Costa,
            Ewelinny Correia, Obailê Santana e Maria Odara Canuto. Percussão:
            Guilherme Cavalcanti, Vini Morais, Isaac Souza, Tito Farias e Bruno
            Victor. Produção executiva: Marcela Souza. Assessoria de imprensa:
            Daniel Lima. Mídias sociais e design: Casa 5. Figurino: Emerson
            Rodrigues, do Em Cores Ateliê, e Rodrigo Zarina. Tecidos do
            figurino: Dandara Ire. Maquiagem: Paula Badu.
          </p>
          {album ? (
            <Link
              href={`/galeria/${album.slug}`}
              className="mt-8 inline-flex text-sm uppercase tracking-[0.16em] text-clay"
            >
              Ver álbum do espetáculo
            </Link>
          ) : null}
        </div>
      </section>
      <section className="espetaculo-roteiro py-16">
        <div className="mx-auto max-w-6xl px-5">
          <p className="kicker text-gold">Roteiro</p>
          <Roteiro ritmos={ritmos} />
        </div>
      </section>
    </>
  );
}
