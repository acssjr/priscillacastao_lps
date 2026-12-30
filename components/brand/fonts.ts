import localFont from "next/font/local";

export const saans = localFont({
  src: [
    { path: "../../app/links/fonts/Saans-TRIAL-Regular.woff2", weight: "400" },
    { path: "../../app/links/fonts/Saans-TRIAL-Medium.woff2", weight: "500" },
  ],
  display: "swap",
});
