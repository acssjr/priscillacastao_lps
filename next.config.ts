import bundleAnalyzer from "@next/bundle-analyzer";
import type { NextConfig } from "next";
import { PHASE_PRODUCTION_BUILD } from "next/constants";
import { BIO_HOST, MAIN_SITE_ORIGIN } from "./lib/google-analytics";
import { resolveDefaultWhatsAppPhone } from "./lib/whatsapp";

const withBundleAnalyzer = bundleAnalyzer({ enabled: process.env.ANALYZE === "true" });

const nextConfig: NextConfig = {
  distDir: process.env.NEXT_DIST_DIR || ".next",
  reactStrictMode: true,
  devIndicators: false,
  images: { formats: ["image/avif", "image/webp"], qualities: [75, 85] },
  async rewrites() {
    return {
      beforeFiles: [
        { source: "/", has: [{ type: "host", value: "agendamento-priscilla.vercel.app" }], destination: "/agendar" },
        { source: "/", has: [{ type: "host", value: BIO_HOST }], destination: "/bio" },
      ],
    };
  },
  async redirects() {
    const onBio = [{ type: "host" as const, value: BIO_HOST }];
    return [
      { source: "/links", has: onBio, destination: "/", permanent: true },
      { source: "/bio", has: onBio, destination: "/", permanent: true },
      { source: "/links-v2", has: onBio, destination: "/", permanent: true },
      { source: "/evolua-no-forro", has: onBio, destination: `${MAIN_SITE_ORIGIN}/evolua-no-forro`, permanent: true },
      { source: "/forro-roots", has: onBio, destination: `${MAIN_SITE_ORIGIN}/forro-roots`, permanent: true },
      { source: "/catalogo", has: onBio, destination: `${MAIN_SITE_ORIGIN}/catalogo`, permanent: true },
      { source: "/catalogo/:path*", has: onBio, destination: `${MAIN_SITE_ORIGIN}/catalogo/:path*`, permanent: true },
      { source: "/agendar", has: onBio, destination: `${MAIN_SITE_ORIGIN}/agendar`, permanent: true },
      { source: "/politica-de-privacidade", has: onBio, destination: `${MAIN_SITE_ORIGIN}/politica-de-privacidade`, permanent: true },
      { source: "/admin", has: onBio, destination: `${MAIN_SITE_ORIGIN}/admin`, permanent: false },
      { source: "/admin/:path*", has: onBio, destination: `${MAIN_SITE_ORIGIN}/admin/:path*`, permanent: false },
    ];
  },
};

export default function config(phase: string) {
  // The number stands in when the database does not answer: without it every contact button of the site would break.
  if (phase === PHASE_PRODUCTION_BUILD && !resolveDefaultWhatsAppPhone()) {
    throw new Error("Falta NEXT_PUBLIC_WHATSAPP_PHONE (55, DDD e número). Configure a variável na hospedagem antes de publicar.");
  }
  return withBundleAnalyzer(nextConfig);
}
