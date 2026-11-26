import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["@electric-sql/pglite", "postgres"],
  eslint: { ignoreDuringBuilds: true },
};

export default nextConfig;
