import bundleAnalyzer from "@next/bundle-analyzer";
import type { NextConfig } from "next";
import { PHASE_PRODUCTION_BUILD } from "next/constants";
import { resolveDefaultWhatsAppPhone } from "./lib/whatsapp";

const withBundleAnalyzer = bundleAnalyzer({ enabled: process.env.ANALYZE === "true" });

const nextConfig: NextConfig = {
  distDir: process.env.NEXT_DIST_DIR || ".next",
  reactStrictMode: true,
  devIndicators: false,
  images: { formats: ["image/avif", "image/webp"], qualities: [75, 85] },
  async rewrites() {
    return { beforeFiles: [{ source: "/", has: [{ type: "host", value: "agendamento-priscilla.vercel.app" }], destination: "/agendar" }] };
  },
};

export default function config(phase: string) {
  // The number stands in when the database does not answer: without it every contact button of the site would break.
  if (phase === PHASE_PRODUCTION_BUILD && !resolveDefaultWhatsAppPhone()) {
    throw new Error("Falta NEXT_PUBLIC_WHATSAPP_PHONE (55, DDD e número). Configure a variável na hospedagem antes de publicar.");
  }
  return withBundleAnalyzer(nextConfig);
}
