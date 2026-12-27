import Image from "next/image";
import Link from "next/link";
import { SocialLinks } from "@/components/SocialLinks";
import { WhatsAppPhones } from "@/components/WhatsAppPhones";
import { mainMenuLinks } from "@/lib/nav";
import { siteContactLinks } from "@/lib/socials";
import type { Site } from "@/lib/types";

export function Footer({ site }: { site: Site }) {
  return (
    <footer className="site-footer mt-auto">
      <div className="brand-stripe h-1 w-full" />
      <div className="mx-auto grid max-w-6xl gap-12 px-5 py-14 md:grid-cols-2 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)_minmax(0,0.9fr)] lg:gap-10">
        <div>
          <Image
            src="/brand/logo-retangular-branco.webp"
            alt={site.name}
            width={280}
            height={96}
            className="logo-swap h-16 w-auto object-contain"
          />
          <p className="site-footer-muted mt-4 text-sm">{site.city}</p>
          <p className="site-footer-copy mt-5 max-w-md text-sm leading-relaxed">
            {site.aboutShort}
          </p>
          <div className="mt-6">
            <SocialLinks links={siteContactLinks(site)} tone="footer" />
          </div>
        </div>
        <div>
          <p className="kicker mb-4">Mapa</p>
          <ul className="site-footer-links grid grid-cols-2 gap-x-8 gap-y-2.5 text-sm">
            {mainMenuLinks.map((link) => (
              <li key={link.href}>
                <Link href={link.href}>{link.label}</Link>
              </li>
            ))}
            <li>
              <Link href="/admin" className="site-footer-admin">
                Área Restrita
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <p className="kicker mb-4">Como nos encontrar</p>
          <ul className="site-footer-links space-y-2 text-sm">
            <li>
              <a href={`mailto:${site.email}`}>{site.email}</a>
            </li>
            {site.phone ? (
              <li>
                <WhatsAppPhones phone={site.phone} origin="rodape" variant="text" />
              </li>
            ) : null}
          </ul>
        </div>
      </div>
      <div className="site-footer-note border-t px-5 py-4 text-center text-xs uppercase tracking-[0.16em]">
        Anke djé, anke bé — que todas e todos se reunam em paz
      </div>
    </footer>
  );
}
