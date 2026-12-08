import "server-only";
import type { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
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

const norm = (e: string) => e.trim().toLowerCase();

/** Emails listed in ADMIN_EMAILS (comma separated) get the admin role. */
export const isAdminEmail = (email: string) =>
  (process.env.ADMIN_EMAILS ?? "").split(",").map(norm).filter(Boolean).includes(norm(email));

type Row = Prisma.UserGetPayload<{ include: { addresses: true } }>;
const include = { addresses: { orderBy: { createdAt: "asc" as const } } };

function toUser(r: Row): User {
  return {
    id: r.id,
    email: r.email,
    name: r.name,
    phone: r.phone ?? undefined,
    passwordHash: r.passwordHash,
    role: r.role,
    sessionVersion: r.sessionVersion,
    wishlist: r.wishlist,
    reset: r.resetTokenHash && r.resetExpiresAt ? { tokenHash: r.resetTokenHash, expiresAt: r.resetExpiresAt.toISOString() } : undefined,
    createdAt: r.createdAt.toISOString(),
    addresses: r.addresses.map((a) => ({
      id: a.id, fullName: a.fullName, phone: a.phone, line1: a.line1, line2: a.line2 ?? undefined, city: a.city,
      region: a.region as Region, digitalAddress: a.digitalAddress ?? undefined, isDefault: a.isDefault,
    })),
  };
}

export async function findUserByEmail(email: string) {
  const r = await db.user.findUnique({ where: { email: norm(email) }, include });
  return r ? toUser(r) : undefined;
}

export async function findUserById(id: string) {
  const r = await db.user.findUnique({ where: { id }, include });
  return r ? toUser(r) : undefined;
}

export async function createUser(input: { email: string; name: string; phone?: string; passwordHash: string }) {
  try {
    const r = await db.user.create({
      data: { email: norm(input.email), name: input.name.trim(), phone: input.phone, passwordHash: input.passwordHash, role: isAdminEmail(input.email) ? "ADMIN" : "CUSTOMER" },
      include,
    });
    return toUser(r);
  } catch (e) {
    if ((e as { code?: string }).code === "P2002") throw new Error("EMAIL_TAKEN");
    throw e;
  }
}

export async function setResetToken(id: string, tokenHash: string, expiresAt: Date) {
  await db.user.update({ where: { id }, data: { resetTokenHash: tokenHash, resetExpiresAt: expiresAt } });
}

/** New password: clears any reset link and signs out every other device. */
export async function setPassword(id: string, passwordHash: string) {
  const r = await db.user.update({ where: { id }, data: { passwordHash, resetTokenHash: null, resetExpiresAt: null, sessionVersion: { increment: 1 } }, include });
  return toUser(r);
}

export async function updateProfile(id: string, data: { name: string; phone?: string }) {
  await db.user.update({ where: { id }, data: { name: data.name, phone: data.phone ?? null } });
}

export async function setWishlist(id: string, ids: string[]) {
  await db.user.update({ where: { id }, data: { wishlist: ids } });
}

export async function addAddress(userId: string, a: Omit<SavedAddress, "id">) {
  await db.$transaction(async (tx) => {
    const count = await tx.address.count({ where: { userId } });
    const isDefault = a.isDefault || count === 0;
    if (isDefault) await tx.address.updateMany({ where: { userId }, data: { isDefault: false } });
    await tx.address.create({ data: { ...a, userId, isDefault } });
  });
}

export async function deleteAddress(userId: string, id: string) {
  await db.$transaction(async (tx) => {
    await tx.address.deleteMany({ where: { id, userId } });
    const rest = await tx.address.findMany({ where: { userId }, orderBy: { createdAt: "asc" } });
    if (rest.length && !rest.some((x) => x.isDefault)) await tx.address.update({ where: { id: rest[0].id }, data: { isDefault: true } });
  });
}

export async function setDefaultAddress(userId: string, id: string) {
  const owns = await db.address.count({ where: { id, userId } });
  if (!owns) return;
  await db.$transaction([
    db.address.updateMany({ where: { userId }, data: { isDefault: false } }),
    db.address.update({ where: { id }, data: { isDefault: true } }),
  ]);
}
