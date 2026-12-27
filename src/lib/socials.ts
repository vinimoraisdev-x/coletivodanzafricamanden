import type { Site, SocialLink } from "@/lib/types";

export function siteSocialLinks(site: Site): SocialLink[] {
  return [
    { label: `Instagram ${site.instagramHandle}`, href: site.instagram },
    ...(site.youtube
      ? [{ label: "YouTube do Coletivo DanzÁfrica Mandén", href: site.youtube }]
      : []),
    ...(site.facebook
      ? [{ label: "Facebook do DanzÁfrica Mandén", href: site.facebook }]
      : []),
  ];
}

export function siteContactLinks(site: Site): SocialLink[] {
  return [
    ...siteSocialLinks(site),
    { label: `E-mail ${site.email}`, href: `mailto:${site.email}` },
  ];
}
