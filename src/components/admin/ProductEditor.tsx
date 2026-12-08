"use client";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { cn } from "@/lib/cn";
import type { Category, Product, ProductImage } from "@/lib/catalog/types";
import { deleteProduct, saveProduct, type ProductInput } from "@/app/admin/actions";
import { Button } from "@/components/ui/Button";

type VariantRow = { key: string; id?: string; option: "Colour" | "Scent" | "Size" | "Edition"; name: string; stock: string; price: string; imageIndex: number };

const cedis = (p?: number) => (p == null ? "" : (p / 100).toFixed(2).replace(/\.00$/, ""));
const inputCls = (err?: string) => cn("w-full border bg-ivory px-4 py-3 text-base outline-none focus:border-espresso", err ? "border-burgundy" : "border-espresso/20");

export function ProductEditor({ product, categories }: { product?: Product; categories: Category[] }) {
  const router = useRouter();
  const [f, setF] = useState({
    name: product?.name ?? "",
    slug: product?.slug ?? "",
    brand: product?.brand ?? "",
    category: product?.category ?? ("" as Product["category"] | ""),
    price: cedis(product?.price),
    compareAtPrice: cedis(product?.compareAtPrice),
    stock: String(product?.stock ?? 1),
    description: product?.description ?? "",
    details: product?.details.join("\n") ?? "",
    tags: product?.tags.join(", ") ?? "",
    featured: !!product?.featured,
    hidden: !!product?.hidden,
  });
  const [images, setImages] = useState<ProductImage[]>(product?.images ?? []);
  const [variants, setVariants] = useState<VariantRow[]>(
    product?.variants.map((v) => ({ key: v.id, id: v.id, option: v.option, name: v.name, stock: String(v.stock), price: cedis(v.price), imageIndex: v.image ? product.images.findIndex((i) => i.src === v.image!.src) : -1 })) ?? [],
  );
  const [balance, setBalance] = useState(true);
  const [uploading, setUploading] = useState(0);
  const [uploadError, setUploadError] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(null);
  const [saving, startSave] = useTransition();
  const [confirmDelete, setConfirmDelete] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const value = e.target.type === "checkbox" ? (e.target as HTMLInputElement).checked : e.target.value;
    setF((s) => ({ ...s, [k]: value }));
    setErrors((er) => ({ ...er, [k]: "" }));
  };

  const upload = async (files: FileList | null) => {
    if (!files?.length) return;
    setUploadError("");
    const list = Array.from(files).slice(0, 12 - images.length);
    setUploading((n) => n + list.length);
    for (const file of list) {
      const body = new FormData();
      body.append("file", file);
      body.append("balance", balance ? "1" : "0");
      try {
        const res = await fetch("/api/admin/uploads", { method: "POST", body });
        const data = await res.json();
        if (!res.ok) setUploadError(`${file.name}: ${data.error ?? "upload failed"}`);
        else setImages((imgs) => [...imgs, { src: data.src, width: data.width, height: data.height, alt: "" }]);
      } catch {
        setUploadError(`${file.name}: upload failed. Check your connection.`);
      } finally {
        setUploading((n) => n - 1);
      }
    }
    if (fileRef.current) fileRef.current.value = "";
  };

  const moveImage = (i: number, to: number) =>
    setImages((imgs) => {
      const next = imgs.slice();
      const [m] = next.splice(i, 1);
      next.splice(to, 0, m);
      // Keep variant photo links pointing at the same picture
      setVariants((vs) => vs.map((v) => (v.imageIndex < 0 ? v : { ...v, imageIndex: next.indexOf(imgs[v.imageIndex]) })));
      return next;
    });
  const removeImage = (i: number) => {
    setVariants((vs) => vs.map((v) => ({ ...v, imageIndex: v.imageIndex === i ? -1 : v.imageIndex > i ? v.imageIndex - 1 : v.imageIndex })));
    setImages((imgs) => imgs.filter((_, k) => k !== i));
  };

  const save = () => {
    setNotice(null);
    const input: ProductInput = {
      id: product?.id,
      ...f,
      category: f.category as Product["category"],
      images,
      variants: variants.map((v) => ({ id: v.id, option: v.option, name: v.name, stock: v.stock, price: v.price, imageIndex: v.imageIndex })),
    };
    startSave(async () => {
      const r = await saveProduct(input);
      if (!r.ok) {
        setErrors(r.fields ?? {});
        setNotice({ ok: false, text: r.error });
        return;
      }
      setErrors({});
      setNotice({ ok: true, text: r.hiddenBecauseNoPhoto ? "Saved, but hidden from the store until it has a photo." : "Saved. The store is updated." });
      if (r.hiddenBecauseNoPhoto) setF((s) => ({ ...s, hidden: true }));
      setF((s) => ({ ...s, slug: r.slug }));
      if (!product) router.replace(`/admin/products/${r.id}`);
      else router.refresh();
    });
  };

  const remove = () =>
    startSave(async () => {
      await deleteProduct(product!.id);
      router.replace("/admin/products");
    });

  const usesVariants = variants.length > 0;

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        save();
      }}
      noValidate
      className="grid gap-10 lg:grid-cols-12"
    >
      <div className="space-y-12 lg:col-span-8">
        <div>
          <Link href="/admin/products" className="eyebrow text-stone hover:text-espresso">← All products</Link>
          <h1 className="mt-3 font-serif text-4xl md:text-5xl">{product ? product.name : "New product"}</h1>
        </div>

        {/* Photos */}
        <Panel title="Photos" hint="The first photo is the main one. Photos on a plain light background look best next to the rest of the shop.">
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
            <AnimatePresence initial={false}>
              {images.map((img, i) => (
                <motion.li key={img.src} layout initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} className="group relative">
                  <div className="product-tile relative aspect-[4/5] overflow-hidden">
                    <Image src={img.src} alt={img.alt || f.name} fill sizes="200px" className="object-contain p-3 mix-blend-multiply" unoptimized={img.src.endsWith(".svg")} />
                    {i === 0 && <span className="eyebrow absolute left-2 top-2 bg-espresso px-2 py-1 text-[10px] text-ivory">Main</span>}
                  </div>
                  <div className="mt-2 flex items-center justify-between gap-1 text-xs">
                    <span className="flex gap-1">
                      <IconBtn label="Move earlier" disabled={i === 0} onClick={() => moveImage(i, i - 1)}>←</IconBtn>
                      <IconBtn label="Move later" disabled={i === images.length - 1} onClick={() => moveImage(i, i + 1)}>→</IconBtn>
                    </span>
                    {i !== 0 && <button type="button" className="link-draw" onClick={() => moveImage(i, 0)}>Make main</button>}
                    <IconBtn label="Remove photo" onClick={() => removeImage(i)} className="text-burgundy">✕</IconBtn>
                  </div>
                </motion.li>
              ))}
            </AnimatePresence>
            {Array.from({ length: uploading }).map((_, i) => (
              <li key={`up${i}`} className="product-tile grid aspect-[4/5] animate-pulse place-items-center text-sm text-stone">Uploading…</li>
            ))}
            {images.length + uploading < 12 && (
              <li>
                <label className={cn("grid aspect-[4/5] cursor-pointer place-items-center border border-dashed p-4 text-center text-sm transition-colors hover:border-espresso hover:bg-cream", errors.images ? "border-burgundy" : "border-espresso/30")}>
                  <span>
                    <span className="block font-serif text-3xl">+</span>
                    Add photos
                    <span className="mt-1 block text-xs text-stone">JPG, PNG or WebP · up to 15 MB</span>
                  </span>
                  <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" multiple className="sr-only" onChange={(e) => upload(e.target.files)} />
                </label>
              </li>
            )}
          </ul>
          <label className="mt-4 flex items-start gap-3 text-sm">
            <input type="checkbox" checked={balance} onChange={(e) => setBalance(e.target.checked)} className="mt-0.5 h-4 w-4 accent-espresso" />
            <span>Brighten the background to white so new photos match the shop <span className="text-stone">(turn off for photos with a coloured or styled background)</span></span>
          </label>
          {uploadError && <p role="alert" className="mt-3 text-sm text-burgundy">{uploadError}</p>}
        </Panel>

        <Panel title="About the product">
          <div className="grid gap-5 md:grid-cols-2">
            <Text className="md:col-span-2" label="Name" required value={f.name} onChange={set("name")} error={errors.name} />
            <Text label="Brand (optional)" value={f.brand} onChange={set("brand")} />
            <label className="block">
              <Label required>Category</Label>
              <select value={f.category} onChange={set("category")} className={inputCls(errors.category)} aria-invalid={!!errors.category}>
                <option value="">Choose a category</option>
                {categories.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
              </select>
              {errors.category && <Err>Choose a category</Err>}
            </label>
            <label className="block md:col-span-2">
              <Label required>Description</Label>
              <textarea rows={4} value={f.description} onChange={set("description")} className={inputCls(errors.description)} aria-invalid={!!errors.description} />
              {errors.description && <Err>{errors.description}</Err>}
            </label>
            <label className="block md:col-span-2">
              <Label>Details, one per line</Label>
              <textarea rows={4} value={f.details} onChange={set("details")} placeholder={"Genuine leather\nGold-tone hardware\n23 cm shoulder drop"} className={inputCls()} />
            </label>
            <Text label="Search tags, separated by commas" value={f.tags} onChange={set("tags")} placeholder="gift, everyday, leather" />
            <Text label="Web address" value={f.slug} onChange={set("slug")} error={errors.slug} hint={f.slug ? `/product/${f.slug}` : "Made from the name"} />
          </div>
        </Panel>

        <Panel title="Price and stock">
          <div className="grid gap-5 md:grid-cols-3">
            <Text label="Price (GH₵)" required inputMode="decimal" value={f.price} onChange={set("price")} error={errors.price} />
            <Text label="Was price (optional)" inputMode="decimal" value={f.compareAtPrice} onChange={set("compareAtPrice")} error={errors.compareAtPrice} hint="Shows as a sale price" />
            {!usesVariants && <Text label="In stock" required inputMode="numeric" value={f.stock} onChange={set("stock")} error={errors.stock} />}
          </div>
        </Panel>

        <Panel title="Options" hint="Colours, scents or sizes. Each option has its own stock, and can have its own price and photo.">
          {variants.length > 0 && (
            <ul className="space-y-3">
              {variants.map((v, i) => {
                const upd = (patch: Partial<VariantRow>) => setVariants((vs) => vs.map((x, k) => (k === i ? { ...x, ...patch } : x)));
                return (
                  <li key={v.key} className="grid grid-cols-2 gap-3 border border-espresso/15 p-4 md:grid-cols-[110px_1fr_90px_110px_140px_auto] md:items-end">
                    <label className="block"><Label>Type</Label>
                      <select value={v.option} onChange={(e) => upd({ option: e.target.value as VariantRow["option"] })} className={inputCls()}>
                        {["Colour", "Scent", "Size", "Edition"].map((o) => <option key={o}>{o}</option>)}
                      </select>
                    </label>
                    <Text label="Name" value={v.name} onChange={(e) => upd({ name: e.target.value })} error={errors[`variants.${i}.name`]} />
                    <Text label="Stock" inputMode="numeric" value={v.stock} onChange={(e) => upd({ stock: e.target.value })} error={errors[`variants.${i}.stock`]} />
                    <Text label="Own price" inputMode="decimal" placeholder="Same" value={v.price} onChange={(e) => upd({ price: e.target.value })} />
                    <label className="block"><Label>Photo</Label>
                      <select value={v.imageIndex} onChange={(e) => upd({ imageIndex: Number(e.target.value) })} className={inputCls()}>
                        <option value={-1}>Main photo</option>
                        {images.map((_, k) => <option key={k} value={k}>Photo {k + 1}</option>)}
                      </select>
                    </label>
                    <button type="button" onClick={() => setVariants((vs) => vs.filter((_, k) => k !== i))} className="eyebrow py-3 text-burgundy md:px-2">Remove</button>
                  </li>
                );
              })}
            </ul>
          )}
          <button type="button" onClick={() => setVariants((vs) => [...vs, { key: crypto.randomUUID(), option: vs[0]?.option ?? "Colour", name: "", stock: "1", price: "", imageIndex: -1 }])} className="eyebrow mt-4 border border-espresso/40 px-5 py-3 hover:bg-espresso hover:text-ivory">
            + Add an option
          </button>
        </Panel>
      </div>

      <aside className="lg:col-span-4">
        <div className="space-y-6 bg-cream p-6 lg:sticky lg:top-28">
          <h2 className="eyebrow">Publishing</h2>
          <Toggle checked={!f.hidden} onChange={(on) => setF((s) => ({ ...s, hidden: !on }))} title="Show in the store" sub={images.length ? "Customers can see and buy it" : "Needs at least one photo"} />
          <Toggle checked={f.featured} onChange={(on) => setF((s) => ({ ...s, featured: on }))} title="Feature it" sub="Shown first in the shop and on the homepage" />
          <AnimatePresence>
            {notice && (
              <motion.p initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} role={notice.ok ? "status" : "alert"} className={cn("border-l-2 bg-ivory px-4 py-3 text-sm", notice.ok ? "border-olive" : "border-burgundy text-burgundy")}>
                {notice.text}
              </motion.p>
            )}
          </AnimatePresence>
          <Button type="submit" disabled={saving || uploading > 0} className="w-full">{saving ? "Saving…" : uploading ? "Waiting for photos…" : product ? "Save changes" : "Add product"}</Button>
          {product && !f.hidden && <Link href={`/product/${f.slug}`} target="_blank" className="link-draw block text-center text-sm">View in the store ↗</Link>}
          {product && (
            <div className="border-t border-espresso/15 pt-5 text-center text-sm">
              {confirmDelete ? (
                <span className="flex flex-wrap items-center justify-center gap-3">
                  Delete for good?
                  <button type="button" onClick={remove} className="font-medium text-burgundy underline">Yes, delete</button>
                  <button type="button" onClick={() => setConfirmDelete(false)} className="underline">Keep it</button>
                </span>
              ) : (
                <button type="button" onClick={() => setConfirmDelete(true)} className="text-burgundy underline">Delete product</button>
              )}
              <p className="mt-2 text-xs text-stone">To take it off sale for a while, hide it instead.</p>
            </div>
          )}
        </div>
      </aside>
    </form>
  );
}

function Panel({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="border-b border-espresso/15 pb-3 font-serif text-3xl">{title}</h2>
      {hint && <p className="mt-3 text-sm text-stone">{hint}</p>}
      <div className="mt-6">{children}</div>
    </section>
  );
}
const Label = ({ children, required }: { children: React.ReactNode; required?: boolean }) => (
  <span className="eyebrow mb-2 block text-stone">{children}{required && <span aria-hidden className="text-terracotta"> *</span>}</span>
);
const Err = ({ children }: { children: React.ReactNode }) => <span className="mt-1.5 block text-xs text-burgundy">{children}</span>;

function Text({ label, error, hint, className, required, ...rest }: React.ComponentProps<"input"> & { label: string; error?: string; hint?: string }) {
  return (
    <label className={cn("block", className)}>
      <Label required={required}>{label}</Label>
      <input {...rest} aria-invalid={!!error} className={inputCls(error)} />
      {error ? <Err>{error}</Err> : hint ? <span className="mt-1.5 block truncate text-xs text-stone">{hint}</span> : null}
    </label>
  );
}

function IconBtn({ label, className, ...rest }: React.ComponentProps<"button"> & { label: string }) {
  return <button type="button" aria-label={label} title={label} className={cn("grid h-7 w-7 place-items-center border border-espresso/20 hover:bg-espresso hover:text-ivory disabled:opacity-30", className)} {...rest} />;
}

function Toggle({ checked, onChange, title, sub }: { checked: boolean; onChange: (v: boolean) => void; title: string; sub: string }) {
  return (
    <button type="button" role="switch" aria-checked={checked} onClick={() => onChange(!checked)} className="flex w-full items-center gap-4 text-left">
      <span className={cn("relative h-6 w-11 shrink-0 rounded-full transition-colors", checked ? "bg-olive" : "bg-espresso/25")}>
        <motion.span layout className={cn("absolute top-1 h-4 w-4 rounded-full bg-ivory", checked ? "right-1" : "left-1")} />
      </span>
      <span>
        <span className="block font-medium">{title}</span>
        <span className="block text-xs text-stone">{sub}</span>
      </span>
    </button>
  );
}
