import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import type { ReactNode } from "react";
import { PageTransition } from "@/components/navigation/PageTransition";
import { CatalogTransition } from "@/components/navigation/CatalogTransition";
import { Analytics } from "@/components/consent/Analytics";
import { SEARCH_CONSOLE_TOKENS } from "@/lib/google-analytics";
import { DEFAULT_SITE_URL } from "@/lib/whatsapp";
import { CONSENT_KEY } from "@/lib/consent";
import "./globals.css";

// Not preloaded: the landing pages, /links and /catalogo use Saans, and this one would compete with their first photo.
const sans = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-sans", display: "swap", preload: false });

export const metadata: Metadata = {
  metadataBase: new URL(DEFAULT_SITE_URL),
  title: "Priscilla Castão | Aulas particulares de forró em Salvador",
  description: "Aulas particulares de forró com Priscilla Castão em Salvador.",
  applicationName: "Priscilla Castão",
  verification: { google: SEARCH_CONSOLE_TOKENS },
  manifest: "/site.webmanifest",
  icons: {
    icon: [
      { url: "/favicon-96x96.png?v=terracotta-p", type: "image/png", sizes: "96x96" },
      { url: "/favicon.svg?v=terracotta-p", type: "image/svg+xml" },
    ],
    shortcut: "/favicon.ico?v=terracotta-p",
    apple: [{ url: "/apple-touch-icon.png?v=terracotta-p", type: "image/png", sizes: "180x180" }],
  },
  appleWebApp: {
    capable: true,
    title: "Priscilla Castão",
    statusBarStyle: "default",
  },
};

export const viewport: Viewport = {
  themeColor: "#864129",
};

// Runs before the first paint, so the landing cover already leaves room for the cookie notice and nothing jumps when it opens.
const MARK_FIRST_VISIT = `(()=>{let c;try{c=localStorage.getItem("${CONSENT_KEY}")}catch{}/^(accepted|rejected)$/.test(c)||document.documentElement.setAttribute("data-first-visit","")})()`;

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="pt-BR" data-scroll-behavior="smooth" className={sans.variable} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: MARK_FIRST_VISIT }} /></head>
      <body>
        <a className="skip-link" href="#conteudo">Pular para o conteúdo</a>
        <PageTransition />
        <CatalogTransition />
        {children}
        <Analytics />
      </body>
    </html>
  );
}
