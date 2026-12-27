import type { Metadata } from "next";
import { AgendaCard } from "@/components/AgendaCard";
import { PageHero } from "@/components/PageHero";
import { getEventos } from "@/lib/content";

export const metadata: Metadata = { title: "Agenda" };

export default async function AgendaPage() {
  const eventos = await getEventos();

  return (
    <>
      <PageHero
        marksClassName="hero-agenda"
        forms={["koma-set", "baro-bells"]}
        kicker="Calendário"
        title="O tambor na cidade."
        text="Aulas, oficinas, presença territorial e memória dos encontros já realizados."
      />
      <section className="mx-auto w-full max-w-5xl px-4 py-12 sm:px-5 sm:py-16">
        <div className="grid gap-5">
          {eventos.map((evento) => (
            <AgendaCard key={evento.slug} evento={evento} />
          ))}
        </div>
      </section>
    </>
  );
}
