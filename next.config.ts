import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: [
    "@prisma/client",
    "@prisma/adapter-libsql",
    "@libsql/client",
    "better-sqlite3",
    "@prisma/adapter-better-sqlite3",
  ],
  turbopack: {
    root: __dirname,
  },
};

export default nextConfig;
