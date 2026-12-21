import type { NextConfig } from "next";
const config: NextConfig = {
  devIndicators: false,
  experimental: { cpus: 3 },
  turbopack: { root: process.cwd() },
};
export default config;
