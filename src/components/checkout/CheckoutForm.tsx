"use client";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import { cn } from "@/lib/cn";
import { formatGHS } from "@/lib/money";
import { deliveryMethods, regions, type DeliveryMethodId, type Region } from "@/lib/delivery";
import { selectSubtotal, useCart } from "@/lib/cart/store";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Field } from "./Field";
import { SignedInPing } from "@/components/account/AccountForms";

type Errors = Record<string, string>;

export interface CheckoutPrefill {
  name: string;
  email: string;
  phone?: string;
  addresses: { id: string; fullName: string; phone: string; line1: string; line2?: string; city: string; region: Region; digitalAddress?: string }[];
}

export function CheckoutForm({ paymentsLive, testMode, prefill }: { paymentsLive: boolean; testMode: boolean; prefill?: CheckoutPrefill }) {
  const router = useRouter();
  const { lines, clear } = useCart();
  const subtotal = useCart(selectSubtotal);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const saved = prefill?.addresses ?? [];
  const fromAddress = (a?: CheckoutPrefill["addresses"][number]) => ({
    fullName: a?.fullName ?? prefill?.name ?? "",
    line1: a?.line1 ?? "",
    line2: a?.line2 ?? "",
    city: a?.city ?? "",
    region: (a?.region ?? "") as Region | "",
    digitalAddress: a?.digitalAddress ?? "",
  });
  const [form, setForm] = useState({ email: prefill?.email ?? "", phone: saved[0]?.phone ?? prefill?.phone ?? "", ...fromAddress(saved[0]), notes: "" });
  const [savedId, setSavedId] = useState(saved[0]?.id ?? "");
  const pickSaved = (id: string) => {
    setSavedId(id);
    const a = saved.find((x) => x.id === id);
    setForm((f) => ({ ...f, ...fromAddress(a), phone: a?.phone ?? f.phone }));
    setErrors({});
  };
  const [method, setMethod] = useState<DeliveryMethodId>("standard");
  const [pay, setPay] = useState<"mobile_money" | "card">("mobile_money");
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const methods = useMemo(() => deliveryMethods(form.region), [form.region]);
  useEffect(() => {
    if (methods.length && !methods.some((m) => m.id === method)) setMethod(methods[0].id);
  }, [methods, method]);
  const chosen = methods.find((m) => m.id === method);
  const total = subtotal + (chosen?.fee ?? 0);

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    setErrors((er) => ({ ...er, [k]: "" }));
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    if (!form.region) return setErrors({ region: "Choose your region" });
    setSubmitting(true);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          lines: lines.map((l) => ({ productId: l.productId, variantId: l.variantId, quantity: l.quantity })),
          contact: { email: form.email, phone: form.phone },
          address: { fullName: form.fullName, phone: form.phone, line1: form.line1, line2: form.line2 || undefined, city: form.city, region: form.region, digitalAddress: form.digitalAddress || undefined, notes: form.notes || undefined },
          delivery: method,
          paymentMethod: pay,
        }),
      });
      const data = await res.json();
      if (res.status === 400) {
        const map: Errors = {};
        for (const i of data.issues ?? []) {
          const k = String(i.path).split(".").pop()!;
          map[k === "email" ? "email" : k] = i.message;
        }
        setErrors(map);
        setFormError(data.error);
        document.querySelector("[aria-invalid=true]")?.scrollIntoView({ behavior: "smooth", block: "center" });
        return;
      }
      if (!res.ok && !data.orderUrl) {
        setFormError(data.error ?? "Something went wrong. Please try again.");
        return;
      }
      // The order now exists on the server; the bag has done its job.
      clear();
      if (data.redirect) window.location.href = data.redirect;
      else router.push(data.orderUrl);
    } catch {
      setFormError("We couldn't reach the shop. Check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (mounted && lines.length === 0) {
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center px-5 pt-24 text-center">
        <h1 className="text-headline font-serif">Your bag is <span className="italic">empty</span></h1>
        <ButtonLink href="/shop" arrow className="mt-8">Browse the shop</ButtonLink>
      </div>
    );
  }

  return (
    <div className="px-5 pb-32 pt-28 md:px-10 md:pt-36">
      <form onSubmit={submit} noValidate className="mx-auto grid max-w-[1400px] gap-12 lg:grid-cols-12">
        <div className="space-y-14 lg:col-span-7">
          <h1 className="text-display font-serif">Check<span className="italic">out</span></h1>

          {prefill && <SignedInPing />}
          {prefill ? (
            <p className="-mt-6 text-sm text-stone">Signed in as <strong className="text-espresso">{prefill.email}</strong>. This order will appear in your account.</p>
          ) : (
            <p className="-mt-6 text-sm text-stone">
              Have an account? <Link href="/account?next=/checkout" className="link-draw text-espresso">Sign in</Link> to use your saved addresses.
            </p>
          )}

          <Section n="01" title="Contact">
            <div className="grid gap-5 md:grid-cols-2">
              <Field label="Email" name="email" type="email" autoComplete="email" required value={form.email} onChange={set("email")} error={errors.email} hint="For your receipt and order updates" />
              <Field label="Phone" name="phone" type="tel" autoComplete="tel" inputMode="tel" required placeholder="024 123 4567" value={form.phone} onChange={set("phone")} error={errors.phone} hint="Our rider calls this number" />
            </div>
          </Section>

          <Section n="02" title="Delivery address">
            {saved.length > 0 && (
              <div className="mb-6 flex flex-wrap gap-2" role="radiogroup" aria-label="Saved addresses">
                {saved.map((a) => (
                  <button key={a.id} type="button" role="radio" aria-checked={savedId === a.id} onClick={() => pickSaved(a.id)} className={cn("border px-4 py-2.5 text-left text-sm transition-colors", savedId === a.id ? "border-espresso bg-cream" : "border-espresso/15 hover:border-espresso/40")}>
                    <span className="block font-medium">{a.line1}</span>
                    <span className="block text-xs text-stone">{a.city}, {a.region}</span>
                  </button>
                ))}
                <button type="button" role="radio" aria-checked={savedId === ""} onClick={() => pickSaved("")} className={cn("border px-4 py-2.5 text-sm transition-colors", savedId === "" ? "border-espresso bg-cream" : "border-espresso/15 hover:border-espresso/40")}>
                  New address
                </button>
              </div>
            )}
            <div className="grid gap-5 md:grid-cols-2">
              <Field className="md:col-span-2" label="Full name" name="fullName" autoComplete="name" required value={form.fullName} onChange={set("fullName")} error={errors.fullName} />
              <Field className="md:col-span-2" label="Street, house number or area" name="line1" autoComplete="address-line1" required value={form.line1} onChange={set("line1")} error={errors.line1} />
              <Field className="md:col-span-2" label="Landmark or directions (optional)" name="line2" autoComplete="address-line2" placeholder="e.g. Opposite the Total filling station" value={form.line2} onChange={set("line2")} />
              <Field label="Town or city" name="city" autoComplete="address-level2" required value={form.city} onChange={set("city")} error={errors.city} />
              <label className="block">
                <span className="eyebrow mb-2 block text-stone">Region<span aria-hidden className="text-terracotta"> *</span></span>
                <select name="region" required value={form.region} onChange={set("region")} aria-invalid={!!errors.region} className={cn("w-full border bg-ivory px-4 py-3.5 text-base", errors.region ? "border-burgundy" : "border-espresso/20")}>
                  <option value="">Choose a region</option>
                  {regions.map((r) => (<option key={r}>{r}</option>))}
                </select>
                {errors.region && <span className="mt-1.5 block text-xs text-burgundy">{errors.region}</span>}
              </label>
              <Field label="GhanaPost GPS address (optional)" name="digitalAddress" placeholder="GA-123-4567" value={form.digitalAddress} onChange={set("digitalAddress")} error={errors.digitalAddress} />
            </div>
          </Section>

          <Section n="03" title="Delivery method">
            {methods.length === 0 ? (
              <p className="text-sm text-stone">Choose your region to see delivery options and fees.</p>
            ) : (
              <div className="space-y-3" role="radiogroup" aria-label="Delivery method">
                {methods.map((m) => (
                  <Choice key={m.id} on={method === m.id} onSelect={() => setMethod(m.id)} title={m.label} sub={`${m.description} · ${m.eta}`} right={m.fee ? formatGHS(m.fee) : "Free"} />
                ))}
              </div>
            )}
          </Section>

          <Section n="04" title="Payment">
            <div className="space-y-3" role="radiogroup" aria-label="Payment method">
              <Choice on={pay === "mobile_money"} onSelect={() => setPay("mobile_money")} title="Mobile Money" sub="MTN MoMo, Telecel Cash or AirtelTigo Money. Approve the prompt on your phone." right="MoMo" />
              <Choice on={pay === "card"} onSelect={() => setPay("card")} title="Card" sub="Visa or Mastercard, secured by Paystack" right="Card" />
            </div>
            <p className="mt-4 text-xs text-stone">You'll finish paying on Paystack's secure page. We never see or store your card or wallet PIN.</p>
            {!paymentsLive && (
              <p className="mt-4 border-l-2 border-terracotta bg-cream px-4 py-3 text-sm">
                Online payment isn't switched on yet. You can still place the order; it will be saved as <strong>awaiting payment</strong> and nothing will be charged.
              </p>
            )}
            {testMode && <p className="mt-4 border-l-2 border-olive bg-cream px-4 py-3 text-sm">Paystack test mode: use Paystack's test numbers and cards. No real money moves.</p>}
          </Section>
        </div>

        <aside className="lg:col-span-5">
          <div className="bg-cream p-6 md:p-8 lg:sticky lg:top-28">
            <h2 className="eyebrow mb-6">Your order</h2>
            <ul className="max-h-80 space-y-4 overflow-y-auto pr-1">
              {(mounted ? lines : []).map((l) => (
                <li key={`${l.productId}${l.variantId}`} className="flex items-center gap-4">
                  <span className="relative h-16 w-14 shrink-0 bg-ivory">
                    <Image src={l.image} alt="" fill sizes="56px" className="object-contain p-1 mix-blend-multiply" unoptimized={l.image.endsWith(".svg")} />
                    <span className="absolute -right-2 -top-2 grid h-5 min-w-5 place-items-center rounded-full bg-espresso px-1 text-[10px] text-ivory">{l.quantity}</span>
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-serif text-lg leading-tight">{l.name}</span>
                    {l.variantName && <span className="text-xs text-stone">{l.variantName}</span>}
                  </span>
                  <span className="text-sm tabular-nums">{formatGHS(l.unitPrice * l.quantity)}</span>
                </li>
              ))}
            </ul>
            <dl className="mt-6 space-y-3 border-t border-espresso/15 pt-6 text-sm">
              <div className="flex justify-between"><dt>Subtotal</dt><dd className="tabular-nums">{formatGHS(mounted ? subtotal : 0)}</dd></div>
              <div className="flex justify-between"><dt>Delivery</dt><dd className="tabular-nums">{chosen ? (chosen.fee ? formatGHS(chosen.fee) : "Free") : "Choose region"}</dd></div>
            </dl>
            <div className="mt-6 flex items-baseline justify-between border-t border-espresso/15 pt-6">
              <span className="eyebrow">Total</span>
              <motion.span key={total} initial={{ opacity: 0.4, y: -6 }} animate={{ opacity: 1, y: 0 }} className="font-serif text-3xl tabular-nums">{formatGHS(mounted ? total : 0)}</motion.span>
            </div>
            {formError && <p role="alert" className="mt-5 text-sm text-burgundy">{formError}</p>}
            <Button type="submit" disabled={submitting || !mounted || lines.length === 0} className="mt-6 w-full" arrow={!submitting}>
              {submitting ? "Placing order…" : paymentsLive ? `Pay ${formatGHS(total)}` : "Place order"}
            </Button>
            <p className="mt-4 text-center text-xs text-stone">
              By placing your order you agree to our <Link href="/terms" className="underline">terms</Link> and <Link href="/privacy" className="underline">privacy policy</Link>.
            </p>
          </div>
        </aside>
      </form>
    </div>
  );
}

function Section({ n, title, children }: { n: string; title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="mb-6 flex items-baseline gap-4 border-b border-espresso/15 pb-4 font-serif text-3xl">
        <span className="eyebrow text-terracotta">{n}</span>
        {title}
      </h2>
      {children}
    </section>
  );
}

function Choice({ on, onSelect, title, sub, right }: { on: boolean; onSelect: () => void; title: string; sub: string; right: string }) {
  return (
    <button type="button" role="radio" aria-checked={on} onClick={onSelect} className={cn("flex w-full items-center gap-4 border px-5 py-4 text-left transition-colors", on ? "border-espresso bg-ivory" : "border-espresso/15 hover:border-espresso/40")}>
      <span className={cn("grid h-5 w-5 shrink-0 place-items-center rounded-full border", on ? "border-espresso" : "border-espresso/30")}>
        {on && <span className="h-2.5 w-2.5 rounded-full bg-espresso" />}
      </span>
      <span className="flex-1">
        <span className="block font-medium">{title}</span>
        <span className="block text-sm text-stone">{sub}</span>
      </span>
      <span className="eyebrow shrink-0">{right}</span>
    </button>
  );
}
