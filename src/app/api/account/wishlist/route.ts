import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { currentUser } from "@/lib/auth/session";
import { updateUser } from "@/lib/auth/users";
import { allProducts } from "@/lib/catalog/store";

export const dynamic = "force-dynamic";

/** GET: the signed-in customer's saved wishlist (or signedIn:false). */
export async function GET() {
  const user = await currentUser();
  if (!user) return NextResponse.json({ signedIn: false });
  return NextResponse.json({ signedIn: true, ids: user.wishlist });
}

/** PUT: replaces the saved wishlist with the given product ids. */
export async function PUT(req: NextRequest) {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  const parsed = z.object({ ids: z.array(z.string()).max(200) }).safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Bad request" }, { status: 400 });
  const known = new Set(allProducts().map((p) => p.id));
  const ids = [...new Set(parsed.data.ids.filter((id) => known.has(id)))];
  await updateUser(user.id, (u) => ({ ...u, wishlist: ids }));
  return NextResponse.json({ ids });
}
