import type { NextConfig } from "next";
import withPWAInit, { runtimeCaching } from "@ducanh2912/next-pwa";

const nextConfig: NextConfig = {
  output: "standalone",
};

// O Turbopack (padrão do Next 16) não suporta plugins webpack, então o service worker só é
// gerado em `next build --webpack` (ver script "build" no package.json) — em dev (Turbopack)
// o PWA fica desabilitado mesmo, então não há conflito.
const withPWA = withPWAInit({
  dest: "public",
  disable: process.env.NODE_ENV === "development",
  register: true,
  cacheOnFrontEndNav: true,
  workboxOptions: {
    runtimeCaching,
  },
});

export default withPWA(nextConfig);
