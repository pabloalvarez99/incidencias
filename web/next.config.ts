import type { NextConfig } from "next";

// La API en Rust vive en otro proyecto de Vercel. El navegador siempre habla con /api/* en
// este mismo origen y Next reenvía al destino, así no hay CORS ni claves en el cliente.
const apiUrl = process.env.API_URL ?? "http://127.0.0.1:3001";

const nextConfig: NextConfig = {
  async rewrites() {
    return [{ source: "/api/:path*", destination: `${apiUrl}/api/:path*` }];
  },
};

export default nextConfig;
