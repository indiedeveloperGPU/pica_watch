import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // INVARIANTE ZERO BANDA VERCEL: disabilita Image Optimization proxy di Vercel.
  // Tutte le immagini del catalogo vengono servite direttamente dall'URL pubblico Cloudflare R2.
  images: {
    unoptimized: true,
  },
  poweredByHeader: false,
  reactStrictMode: true,
};

export default nextConfig;
