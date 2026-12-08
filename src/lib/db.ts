import "server-only";
import { PrismaClient } from "@prisma/client";

/** One Prisma client per server process (re-used across hot reloads in development). */
const g = globalThis as unknown as { prisma?: PrismaClient };
export const db = g.prisma ?? new PrismaClient();
if (process.env.NODE_ENV !== "production") g.prisma = db;
