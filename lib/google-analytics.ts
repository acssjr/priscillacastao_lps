// Public identifiers: both end up in the page HTML.
export const GA_MEASUREMENT_ID = "G-89NF5VV9NW";
/** One code per address in Search Console: the vercel.app one and priscillacastao.com.br. */
export const SEARCH_CONSOLE_TOKENS = ["7fSC16SAZz54N-cA3Kv69TIKTfoeiWNBh8JIwXMj_-c", "i9pIDt7pYmxvAFHADsjVu8k8e_PDxU5xMuh_TyygOs4"];

export const MAIN_SITE_ORIGIN = "https://priscillacastao.com.br";
export const BIO_HOST = "bio.priscillacastao.com.br";

// Previews, localhost and tests must not send data to the property.
const PRODUCTION_HOSTS = new Set(["priscillacastao.com.br", BIO_HOST, "priscillacastao-lps.vercel.app"]);
export const isMeasuredHost = (hostname: string) => PRODUCTION_HOSTS.has(hostname);

// Admin, booking (name and phone) and private proposals stay out.
const PUBLIC_PATHS = new Set(["/", "/evolua-no-forro", "/forro-roots", "/links", "/bio", "/catalogo", "/politica-de-privacidade"]);
export const isMeasuredPath = (pathname: string) => PUBLIC_PATHS.has(pathname);

// next.config.ts serves the booking flow at "/" on this host.
export const BOOKING_HOST = "agendamento-priscilla.vercel.app";
