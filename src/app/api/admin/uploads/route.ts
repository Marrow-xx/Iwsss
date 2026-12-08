import { NextResponse, type NextRequest } from "next/server";
import crypto from "crypto";
import sharp from "sharp";
import { requireAdmin } from "@/lib/auth/session";
import { savePhoto } from "@/lib/storage";

export const runtime = "nodejs";
const MAX_BYTES = 15 * 1024 * 1024;

/**
 * POST multipart "file" (+ "balance"="1"): resizes to 1600px, optionally
 * balances the background to white like the rest of the catalogue, and
 * saves a WebP. Returns { src, width, height }.
 */
export async function POST(req: NextRequest) {
  if (!(await requireAdmin())) return NextResponse.json({ error: "Not allowed" }, { status: 403 });
  const form = await req.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) return NextResponse.json({ error: "No file" }, { status: 400 });
  if (file.size > MAX_BYTES) return NextResponse.json({ error: "Photo is larger than 15 MB" }, { status: 413 });

  try {
    const input = Buffer.from(await file.arrayBuffer());
    let img = sharp(input, { failOn: "error" }).rotate().flatten({ background: "#ffffff" }).resize({ width: 1600, height: 1600, fit: "inside", withoutEnlargement: true });

    if (form!.get("balance") === "1") {
      // Sample the corners: they're almost always background. Scale each channel so that colour becomes white.
      const { data, info } = await img.clone().resize(64, 64, { fit: "fill" }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
      const px = (x: number, y: number) => [0, 1, 2].map((c) => data[(y * info.width + x) * 3 + c]);
      const corners = [px(1, 1), px(62, 1), px(1, 62), px(62, 62), px(32, 1), px(1, 32), px(62, 32)];
      const avg = [0, 1, 2].map((c) => corners.reduce((n, p) => n + p[c], 0) / corners.length);
      if (Math.min(...avg) > 120) img = img.linear(avg.map((v) => Math.min(1.8, 250 / v)), [0, 0, 0]);
    }

    const { data, info } = await img.webp({ quality: 86 }).toBuffer({ resolveWithObject: true });
    const name = `${crypto.randomBytes(8).toString("hex")}.webp`;
    let src: string;
    try {
      src = await savePhoto(name, data);
    } catch (e) {
      console.error(e);
      return NextResponse.json({ error: "The photo couldn't be stored. Check the Supabase storage settings." }, { status: 502 });
    }
    return NextResponse.json({ src, width: info.width, height: info.height });
  } catch (e) {
    console.error("Upload failed", e);
    return NextResponse.json({ error: "That file isn't a photo we can read. Try a JPG, PNG or WebP." }, { status: 400 });
  }
}
