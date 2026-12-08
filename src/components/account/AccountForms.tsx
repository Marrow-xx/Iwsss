"use client";
import { useActionState, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { cn } from "@/lib/cn";
import { regions } from "@/lib/delivery";
import { addAddress, changePassword, logout, updateDetails, type FormState } from "@/app/account/actions";
import { useWishlist } from "@/lib/cart/wishlist";
import { Field } from "@/components/checkout/Field";
import { Button } from "@/components/ui/Button";
import { FormMessage } from "./AuthForms";
import { AUTH_EVENT } from "./WishlistSync";

const init: FormState = {};

/** Tells the wishlist sync that someone just signed in. */
export function SignedInPing() {
  useEffect(() => {
    window.dispatchEvent(new Event(AUTH_EVENT));
  }, []);
  return null;
}

/** Clears this device's wishlist on sign out so the next person doesn't see it. */
export function SignOutButton() {
  return (
    <form action={logout} onSubmit={() => useWishlist.setState({ ids: [] })}>
      <Button type="submit" variant="outline">Sign out</Button>
    </form>
  );
}

export function DetailsForm({ name, phone, email }: { name: string; phone?: string; email: string }) {
  const [state, action, pending] = useActionState(updateDetails, init);
  return (
    <form action={action} noValidate className="space-y-5">
      <Field label="Email" name="email-readonly" value={email} readOnly disabled hint="Contact us to change your email" />
      <Field label="Full name" name="name" autoComplete="name" required defaultValue={state.values?.name ?? name} error={state.errors?.name} />
      <Field label="Phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="024 123 4567" defaultValue={state.values?.phone ?? phone ?? ""} error={state.errors?.phone} />
      <FormMessage state={state} />
      <Button type="submit" disabled={pending}>{pending ? "Saving…" : "Save details"}</Button>
    </form>
  );
}

export function PasswordForm() {
  const [state, action, pending] = useActionState(changePassword, init);
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state.ok) ref.current?.reset();
  }, [state]);
  return (
    <form ref={ref} action={action} noValidate className="space-y-5">
      <Field label="Current password" name="current" type="password" autoComplete="current-password" required error={state.errors?.current} />
      <Field label="New password" name="password" type="password" autoComplete="new-password" required minLength={8} error={state.errors?.password} hint="At least 8 characters. Changing it signs out your other devices." />
      <FormMessage state={state} />
      <Button type="submit" disabled={pending}>{pending ? "Saving…" : "Change password"}</Button>
    </form>
  );
}

export function AddressForm({ defaultName, defaultPhone, startOpen }: { defaultName: string; defaultPhone?: string; startOpen: boolean }) {
  const [open, setOpen] = useState(startOpen);
  const [state, action, pending] = useActionState(addAddress, init);
  const [round, setRound] = useState(0);
  useEffect(() => {
    if (state.ok) {
      setOpen(false);
      setRound((r) => r + 1);
    }
  }, [state]);
  const v = state.ok ? {} : state.values ?? {};
  const e = state.errors ?? {};

  return (
    <div>
      {state.ok && !open && <div className="mb-4"><FormMessage state={state} /></div>}
      {!open && (
        <Button type="button" variant="outline" onClick={() => setOpen(true)}>Add an address</Button>
      )}
      <AnimatePresence initial={false}>
        {open && (
          <motion.form
            key={round}
            action={action}
            noValidate
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="grid gap-5 border border-espresso/15 bg-ivory p-5 md:grid-cols-2 md:p-8">
              <h3 className="font-serif text-2xl md:col-span-2">New address</h3>
              <Field label="Full name" name="fullName" required autoComplete="name" defaultValue={v.fullName ?? defaultName} error={e.fullName} />
              <Field label="Phone" name="phone" type="tel" inputMode="tel" required autoComplete="tel" placeholder="024 123 4567" defaultValue={v.phone ?? defaultPhone ?? ""} error={e.phone} />
              <Field className="md:col-span-2" label="Street, house number or area" name="line1" required autoComplete="address-line1" defaultValue={v.line1} error={e.line1} />
              <Field className="md:col-span-2" label="Landmark or directions (optional)" name="line2" autoComplete="address-line2" defaultValue={v.line2} />
              <Field label="Town or city" name="city" required autoComplete="address-level2" defaultValue={v.city} error={e.city} />
              <label className="block">
                <span className="eyebrow mb-2 block text-stone">Region<span aria-hidden className="text-terracotta"> *</span></span>
                <select name="region" required defaultValue={v.region ?? ""} aria-invalid={!!e.region} className={cn("w-full border bg-ivory px-4 py-3.5 text-base", e.region ? "border-burgundy" : "border-espresso/20")}>
                  <option value="">Choose a region</option>
                  {regions.map((r) => (<option key={r}>{r}</option>))}
                </select>
                {e.region && <span className="mt-1.5 block text-xs text-burgundy">{e.region}</span>}
              </label>
              <Field label="GhanaPost GPS (optional)" name="digitalAddress" placeholder="GA-123-4567" defaultValue={v.digitalAddress} error={e.digitalAddress} />
              <label className="flex items-center gap-3 self-end pb-3 text-sm">
                <input type="checkbox" name="isDefault" value="1" className="h-4 w-4 accent-espresso" />
                Use as my default address
              </label>
              {!state.ok && state.message && <div className="md:col-span-2"><FormMessage state={state} /></div>}
              <div className="flex flex-wrap gap-3 md:col-span-2">
                <Button type="submit" disabled={pending}>{pending ? "Saving…" : "Save address"}</Button>
                <Button type="button" variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
              </div>
            </div>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}
