import "server-only";
import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";
import { promises as fs } from "fs";
import path from "path";
import crypto from "crypto";
import { findUserById, isAdminEmail, type User } from "./users";

const COOKIE = "iw_session";
const MAX_AGE = 60 * 60 * 24 * 30; // 30 days

let cachedKey: Uint8Array | null = null;
/** AUTH_SECRET signs sessions. Required in production; generated locally for development. */
async function secret() {
  if (cachedKey) return cachedKey;
  let s = process.env.AUTH_SECRET;
  if (!s) {
    if (process.env.NODE_ENV === "production" && process.env.ALLOW_DEV_SECRET !== "1") {
      throw new Error("AUTH_SECRET must be set in production");
    }
    const file = path.join(process.cwd(), ".data", "dev-auth-secret");
    try {
      s = await fs.readFile(file, "utf8");
    } catch {
      s = crypto.randomBytes(32).toString("base64url");
      await fs.mkdir(path.dirname(file), { recursive: true });
      await fs.writeFile(file, s);
    }
  }
  cachedKey = new TextEncoder().encode(s);
  return cachedKey;
}

export async function startSession(user: User) {
  const token = await new SignJWT({ v: user.sessionVersion })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(user.id)
    .setIssuedAt()
    .setExpirationTime(`${MAX_AGE}s`)
    .sign(await secret());
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production" && process.env.INSECURE_COOKIES !== "1",
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE,
  });
}

export async function endSession() {
  (await cookies()).delete(COOKIE);
}

/** The signed-in user, or null. Checks the signature, expiry and session version. */
export async function currentUser(): Promise<User | null> {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, await secret(), { algorithms: ["HS256"] });
    const user = payload.sub ? await findUserById(payload.sub) : undefined;
    if (!user || user.sessionVersion !== payload.v) return null;
    // Keep the role in step with ADMIN_EMAILS
    return isAdminEmail(user.email) && user.role !== "ADMIN" ? { ...user, role: "ADMIN" } : user;
  } catch {
    return null;
  }
}

export async function requireAdmin() {
  const user = await currentUser();
  return user?.role === "ADMIN" ? user : null;
}
