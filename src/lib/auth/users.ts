import "server-only";
import crypto from "crypto";
import { jsonTable } from "@/lib/store/jsonStore";
import type { Region } from "@/lib/delivery";

export type Role = "CUSTOMER" | "ADMIN";

export interface SavedAddress {
  id: string;
  fullName: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  region: Region;
  digitalAddress?: string;
  isDefault: boolean;
}

export interface User {
  id: string;
  email: string;
  name: string;
  phone?: string;
  passwordHash: string;
  role: Role;
  /** Bumped on password change to sign out other devices */
  sessionVersion: number;
  addresses: SavedAddress[];
  wishlist: string[];
  reset?: { tokenHash: string; expiresAt: string };
  createdAt: string;
}

export type PublicUser = Omit<User, "passwordHash" | "reset" | "sessionVersion">;

const table = jsonTable<User>("users");
const norm = (e: string) => e.trim().toLowerCase();

/** Emails listed in ADMIN_EMAILS (comma separated) get the admin role. */
export const isAdminEmail = (email: string) =>
  (process.env.ADMIN_EMAILS ?? "").split(",").map(norm).filter(Boolean).includes(norm(email));

export function toPublic(u: User): PublicUser {
  const { passwordHash: _p, reset: _r, sessionVersion: _s, ...rest } = u;
  void _p; void _r; void _s;
  return rest;
}

export async function findUserByEmail(email: string) {
  return (await table.read()).find((u) => u.email === norm(email));
}

export async function findUserById(id: string) {
  return (await table.read()).find((u) => u.id === id);
}

export async function createUser(input: { email: string; name: string; phone?: string; passwordHash: string }) {
  return table.mutate((rows) => {
    if (rows.some((u) => u.email === norm(input.email))) throw new Error("EMAIL_TAKEN");
    const user: User = {
      id: crypto.randomUUID(),
      email: norm(input.email),
      name: input.name.trim(),
      phone: input.phone,
      passwordHash: input.passwordHash,
      role: isAdminEmail(input.email) ? "ADMIN" : "CUSTOMER",
      sessionVersion: 1,
      addresses: [],
      wishlist: [],
      createdAt: new Date().toISOString(),
    };
    return { rows: [...rows, user], result: user };
  });
}

export async function updateUser(id: string, fn: (u: User) => User) {
  return table.mutate<User | undefined>((rows) => {
    const i = rows.findIndex((u) => u.id === id);
    if (i < 0) return { rows, result: undefined };
    rows[i] = fn(rows[i]);
    return { rows, result: rows[i] };
  });
}

export async function listUsers() {
  return table.read();
}
