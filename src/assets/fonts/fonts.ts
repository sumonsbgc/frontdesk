import localFont from "next/font/local";

export const sfpro = localFont({
  src: [
    { path: "./SF-Pro-Text-Regular.woff2", weight: "400", style: "normal" },
    { path: "./SF-Pro-Text-Medium.woff2", weight: "500", style: "normal" },
    { path: "./SF-Pro-Text-Semibold.woff2", weight: "600", style: "normal" },
    { path: "./SF-Pro-Text-Bold.woff2", weight: "700", style: "normal" },
  ],
  display: "swap",
  variable: "--font-sfpro",
});

export const gotham = localFont({
  src: "./Gotham-Bold.otf",
  display: "swap",
  variable: "--font-gotham",
});
