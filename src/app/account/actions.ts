"use server";
import crypto from "crypto";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { regions } from "@/lib/delivery";
import { burnTime, hashPassword, verifyPassword } from "@/lib/auth/password";
import { rateLimit } from "@/lib/auth/rateLimit";
import { currentUser, endSession, startSession } from "@/lib/auth/session";
import { createUser, findUserByEmail, updateUser, type SavedAddress } from "@/lib/auth/users";
import { sendPasswordResetEmail } from "@/lib/auth/mail";

export interface FormState {
  ok?: boolean;
  message?: string;
  errors?: Record<string, string>;
  values?: Record<string, string>;
}

const ghPhone = z.string().trim().regex(/^(\+?233|0)[235]\d{8}$/, "Enter a Ghana phone number, e.g. 024 123 4567");
const optionalPhone = z.union([z.literal(""), ghPhone]).optional();
const password = z.string().min(8, "Use at least 8 characters").max(200);
const email = z.string().trim().toLowerCase().email("Enter a valid email");

/** Only allow redirects back into this site. */
const safeNext = (v: FormDataEntryValue | null) => {
  const s = typeof v === "string" ? v : "";
  return s.startsWith("/") && !s.startsWith("//") ? s : "/account";
};

function fieldErrors(err: z.ZodError) {
  const out: Record<string, string> = {};
  for (const i of err.issues) out[String(i.path[0])] ??= i.message;
  return out;
}

function echo(fd: FormData, keys: string[]) {
  return Object.fromEntries(keys.map((k) => [k, String(fd.get(k) ?? "")]));
}

/* ---------- Register / sign in / sign out ---------- */

const registerSchema = z.object({ name: z.string().trim().min(2, "Enter your name").max(80), email, phone: optionalPhone, password });

export async function register(_: FormState, fd: FormData): Promise<FormState> {
  const values = echo(fd, ["name", "email", "phone"]);
  const parsed = registerSchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { errors: fieldErrors(parsed.error), values };
  if (!(await rateLimit("register", "", 10, 60 * 60 * 1000))) return { message: "Too many attempts. Please wait a while and try again.", values };

  try {
    const user = await createUser({ ...parsed.data, phone: parsed.data.phone || undefined, passwordHash: await hashPassword(parsed.data.password) });
    await startSession(user);
  } catch (e) {
    if (e instanceof Error && e.message === "EMAIL_TAKEN") return { errors: { email: "An account with this email already exists. Try signing in." }, values };
    throw e;
  }
  redirect(safeNext(fd.get("next")));
}

export async function login(_: FormState, fd: FormData): Promise<FormState> {
  const values = echo(fd, ["email"]);
  const parsed = z.object({ email, password: z.string().min(1, "Enter your password") }).safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { errors: fieldErrors(parsed.error), values };
  if (!(await rateLimit("login", parsed.data.email))) return { message: "Too many sign-in attempts. Please wait 15 minutes, or reset your password.", values };

  const user = await findUserByEmail(parsed.data.email);
  if (!user) {
    await burnTime(parsed.data.password);
    return { message: "That email and password don't match.", values };
  }
  if (!(await verifyPassword(parsed.data.password, user.passwordHash))) return { message: "That email and password don't match.", values };
  await startSession(user);
  redirect(safeNext(fd.get("next")));
}

export async function logout() {
  await endSession();
  redirect("/account");
}

/* ---------- Forgotten password ---------- */

const RESET_TTL = 60 * 60 * 1000; // 1 hour
const sha = (s: string) => crypto.createHash("sha256").update(s).digest("hex");

export async function requestReset(_: FormState, fd: FormData): Promise<FormState> {
  const parsed = email.safeParse(fd.get("email"));
  if (!parsed.success) return { errors: { email: "Enter a valid email" }, values: echo(fd, ["email"]) };
  // Same answer whether or not the account exists, so emails can't be probed.
  const done: FormState = { ok: true, message: "If there's an account for that email, a reset link is on its way. It works for one hour." };
  if (!(await rateLimit("reset", parsed.data, 3, 60 * 60 * 1000))) return done;

  const user = await findUserByEmail(parsed.data);
  if (user) {
    const token = crypto.randomBytes(32).toString("base64url");
    await updateUser(user.id, (u) => ({ ...u, reset: { tokenHash: sha(token), expiresAt: new Date(Date.now() + RESET_TTL).toISOString() } }));
    const origin = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
    await sendPasswordResetEmail(user.email, `${origin}/account/reset?email=${encodeURIComponent(user.email)}&token=${token}`);
  }
  return done;
}

export async function resetPassword(_: FormState, fd: FormData): Promise<FormState> {
  const parsed = z.object({ email, token: z.string().min(10), password }).safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { errors: fieldErrors(parsed.error) };
  if (!(await rateLimit("reset-confirm", parsed.data.email, 10))) return { message: "Too many attempts. Please wait and try again." };

  const user = await findUserByEmail(parsed.data.email);
  const r = user?.reset;
  const valid = r && new Date(r.expiresAt).getTime() > Date.now() && crypto.timingSafeEqual(Buffer.from(sha(parsed.data.token)), Buffer.from(r.tokenHash));
  if (!user || !valid) return { message: "This reset link has expired or was already used. Ask for a new one." };

  const passwordHash = await hashPassword(parsed.data.password);
  const updated = await updateUser(user.id, (u) => ({ ...u, passwordHash, reset: undefined, sessionVersion: u.sessionVersion + 1 }));
  if (updated) await startSession(updated);
  redirect("/account?reset=1");
}

/* ---------- Account details ---------- */

async function signedIn() {
  const user = await currentUser();
  if (!user) redirect("/account");
  return user;
}

export async function updateDetails(_: FormState, fd: FormData): Promise<FormState> {
  const user = await signedIn();
  const parsed = z.object({ name: z.string().trim().min(2, "Enter your name").max(80), phone: optionalPhone }).safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { errors: fieldErrors(parsed.error), values: echo(fd, ["name", "phone"]) };
  await updateUser(user.id, (u) => ({ ...u, name: parsed.data.name, phone: parsed.data.phone || undefined }));
  revalidatePath("/account");
  return { ok: true, message: "Details saved." };
}

export async function changePassword(_: FormState, fd: FormData): Promise<FormState> {
  const user = await signedIn();
  const parsed = z.object({ current: z.string().min(1, "Enter your current password"), password }).safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { errors: fieldErrors(parsed.error) };
  if (!(await rateLimit("change-pw", user.id))) return { message: "Too many attempts. Please wait 15 minutes." };
  if (!(await verifyPassword(parsed.data.current, user.passwordHash))) return { errors: { current: "That isn't your current password" } };

  const passwordHash = await hashPassword(parsed.data.password);
  // Bumping the version signs out every other device.
  const updated = await updateUser(user.id, (u) => ({ ...u, passwordHash, sessionVersion: u.sessionVersion + 1 }));
  if (updated) await startSession(updated);
  return { ok: true, message: "Password changed. Other devices have been signed out." };
}

/* ---------- Addresses ---------- */

const addressSchema = z.object({
  fullName: z.string().trim().min(2, "Enter the full name").max(80),
  phone: ghPhone,
  line1: z.string().trim().min(3, "Enter the street or area").max(120),
  line2: z.string().trim().max(120).optional(),
  city: z.string().trim().min(2, "Enter the town or city").max(60),
  region: z.enum(regions, { message: "Choose a region" }),
  digitalAddress: z.string().trim().toUpperCase().regex(/^$|^[A-Z]{2}-?\d{3,4}-?\d{3,4}$/, "GhanaPost GPS looks like GA-123-4567").optional(),
  isDefault: z.string().optional(),
});

export async function addAddress(_: FormState, fd: FormData): Promise<FormState> {
  const user = await signedIn();
  const parsed = addressSchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { errors: fieldErrors(parsed.error), values: echo(fd, ["fullName", "phone", "line1", "line2", "city", "region", "digitalAddress"]) };
  if (user.addresses.length >= 10) return { message: "You can save up to 10 addresses. Delete one first." };

  const { isDefault, ...a } = parsed.data;
  const makeDefault = !!isDefault || user.addresses.length === 0;
  const address: SavedAddress = { ...a, line2: a.line2 || undefined, digitalAddress: a.digitalAddress || undefined, id: crypto.randomUUID(), isDefault: makeDefault };
  await updateUser(user.id, (u) => ({ ...u, addresses: [...u.addresses.map((x) => (makeDefault ? { ...x, isDefault: false } : x)), address] }));
  revalidatePath("/account");
  return { ok: true, message: "Address saved." };
}

export async function deleteAddress(fd: FormData) {
  const user = await signedIn();
  const id = String(fd.get("id"));
  await updateUser(user.id, (u) => {
    const rest = u.addresses.filter((a) => a.id !== id);
    if (rest.length && !rest.some((a) => a.isDefault)) rest[0] = { ...rest[0], isDefault: true };
    return { ...u, addresses: rest };
  });
  revalidatePath("/account");
}

export async function setDefaultAddress(fd: FormData) {
  const user = await signedIn();
  const id = String(fd.get("id"));
  await updateUser(user.id, (u) => ({ ...u, addresses: u.addresses.map((a) => ({ ...a, isDefault: a.id === id })) }));
  revalidatePath("/account");
}
