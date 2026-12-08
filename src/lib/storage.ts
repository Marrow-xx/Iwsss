import "server-only";
import { promises as fs } from "fs";
import path from "path";

/**
 * Product photo storage. On the live site photos go to a public Supabase
 * Storage bucket (SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY). Without those,
 * for local development only, they're saved in .data/uploads.
 */
const bucket = () => process.env.SUPABASE_STORAGE_BUCKET || "product-photos";
export const cloudStorage = () => !!process.env.SUPABASE_URL && !!process.env.SUPABASE_SERVICE_ROLE_KEY;

export async function savePhoto(name: string, data: Buffer, contentType = "image/webp"): Promise<string> {
  if (cloudStorage()) {
    const base = process.env.SUPABASE_URL!.replace(/\/$/, "");
    const res = await fetch(`${base}/storage/v1/object/${bucket()}/${name}`, {
      method: "POST",
      headers: {
        authorization: `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY}`,
        apikey: process.env.SUPABASE_SERVICE_ROLE_KEY!,
        "content-type": contentType,
        "cache-control": "max-age=31536000",
      },
      body: new Uint8Array(data),
    });
    if (!res.ok) throw new Error(`Supabase upload failed: ${res.status} ${await res.text().catch(() => "")}`);
    return `${base}/storage/v1/object/public/${bucket()}/${name}`;
  }
  if (process.env.VERCEL) throw new Error("Photo storage isn't set up: add SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in Vercel.");
  const dir = path.join(process.cwd(), ".data", "uploads");
  await fs.mkdir(dir, { recursive: true });
  await fs.writeFile(path.join(dir, name), data);
  return `/uploads/${name}`;
}
