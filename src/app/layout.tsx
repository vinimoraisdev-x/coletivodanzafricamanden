import type { Metadata } from "next";
import { AdminBar } from "@/components/AdminBar";
import { isLoggedIn } from "@/lib/auth";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "DanzÁfrica Mandén",
    template: "%s · DanzÁfrica Mandén",
  },
  description:
    "Coletivo pernambucano de dança, percussão e canto do oeste africano. Tradição Malinke, Guiné, Mali e Recife–Olinda.",
  icons: {
    icon: "/brand/logo-quadrada-amarelo.webp",
    apple: "/brand/logo-quadrada-marrom.webp",
  },
};

const themeInitScript = `
(function() {
  try {
    var saved = localStorage.getItem("manden-theme");
    var theme = saved === "light" || saved === "dark" ? saved : "dark";
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
  } catch (e) {}
})();
`;

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const logged = await isLoggedIn();

  return (
    <html
      lang="pt-BR"
      data-theme="dark"
      suppressHydrationWarning
      className="h-full antialiased"
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body
        className={`flex min-h-full flex-col bg-paper text-ink${logged ? " has-admin-bar" : ""}`}
      >
        {logged ? <AdminBar /> : null}
        {children}
      </body>
    </html>
  );
}
