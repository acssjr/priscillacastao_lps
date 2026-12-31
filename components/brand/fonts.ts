import localFont from "next/font/local";

// Western European characters only: 60% lighter than the complete files in `app/links/fonts`, same drawing.
export const saans = localFont({
  src: [
    { path: "./fonts/saans-Regular.woff2", weight: "400" },
    { path: "./fonts/saans-Medium.woff2", weight: "500" },
  ],
  display: "swap",
});
