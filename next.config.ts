import type { NextConfig } from "next";

/* Se exporta como web estática (carpeta out/); los datos los sirve el worker de Cloudflare */
const nextConfig: NextConfig = {
  output: "export",
};

export default nextConfig;
