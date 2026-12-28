import type { Metadata } from "next";
import { ContactForm } from "@/components/ContactForm";
import { PageHero } from "@/components/PageHero";
import { SocialLinks } from "@/components/SocialLinks";
import { WhatsAppPhones } from "@/components/WhatsAppPhones";
import { getSite } from "@/lib/content";
import { siteContactLinks } from "@/lib/socials";

export const metadata: Metadata = { title: "Contato" };

export default async function ContatoPage() {
  const site = await getSite();
  const links = siteContactLinks(site);

  return (
    <>
      <PageHero
        marksClassName="hero-contato"
        forms={["sege-sege"]}
        kicker="A força do coletivo nasce do encontro"
        title="Vamos criar juntos?"
        text="Tem uma ideia, projeto ou convite? Fale com a gente."
      />
      <section className="mx-auto grid max-w-6xl items-start gap-10 px-5 py-16 lg:grid-cols-[minmax(0,1.15fr)_minmax(18rem,0.85fr)]">
        <ContactForm />
        <aside className="contato-card rounded-3xl border border-gold/20 bg-night p-8 text-bone shadow-[0_18px_50px_rgb(0_0_0_/_0.18)] md:p-9">
          <p className="kicker text-gold">Encontro</p>
          <h2 className="font-display mt-3 text-3xl leading-tight">
            Redes e contato
          </h2>
          <p className="contato-card-copy mt-3 text-sm leading-relaxed text-bone/70">
            Acompanhe o coletivo e escreva para convites, oficinas e projetos.
          </p>
          <div className="mt-8">
            <SocialLinks links={links} tone="night" />
          </div>
          <div className="contato-card-meta mt-8 space-y-4 border-t border-gold/15 pt-6 text-sm text-bone/75">
            <p>{site.city}</p>
            <WhatsAppPhones phone={site.phone} origin="contato" variant="buttons" />
          </div>
        </aside>
      </section>
    </>
  );
}
