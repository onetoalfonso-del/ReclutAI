import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Necesario para cargar assets/HMR de dev cuando se accede vía un túnel
  // (VS Code Dev Tunnels) en vez de localhost directamente.
  allowedDevOrigins: ["**.devtunnels.ms"],
  experimental: {
    serverActions: {
      bodySizeLimit: "20mb",
      // Permite usar la app a través de un túnel (VS Code Dev Tunnels) además
      // de localhost — si no, Next.js rechaza los Server Actions por CSRF.
      //
      // "**.devtunnels.ms" (doble asterisco) porque las URLs de dev tunnels
      // tienen 2 niveles de subdominio (ej. j5xtg0h2-3000.brs.devtunnels.ms) —
      // "*" solo cubre uno.
      //
      // "localhost:3000" además del dominio del túnel porque el agente de VS
      // Code Dev Tunnels reenvía la conexión hacia el servidor local seteando
      // el header `origin` como "localhost:3000" (no como la URL pública) —
      // confirmado viendo el log del servidor.
      allowedOrigins: ["**.devtunnels.ms", "localhost:3000"],
    },
  },
};

export default nextConfig;
