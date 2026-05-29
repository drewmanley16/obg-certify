import { PrismaClient } from "@prisma/client";
import { PrismaLibSql } from "@prisma/adapter-libsql";
import path from "path";

function getDbUrl(): string {
  const env = process.env.DATABASE_URL;
  if (env?.startsWith("libsql://") || env?.startsWith("wss://")) return env;
  const dbPath = path.resolve(process.cwd(), "dev.db");
  return `file:${dbPath}`;
}

function createPrismaClient() {
  const url = getDbUrl();
  const authToken = process.env.DATABASE_AUTH_TOKEN;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const adapter = new (PrismaLibSql as any)({ url, ...(authToken ? { authToken } : {}) });
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return new PrismaClient({ adapter } as any);
}

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient };

export const prisma = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
