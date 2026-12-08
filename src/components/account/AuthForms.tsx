"use client";
import Link from "next/link";
import { useActionState, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { cn } from "@/lib/cn";
import { login, register, requestReset, resetPassword, type FormState } from "@/app/account/actions";
import { Field } from "@/components/checkout/Field";
import { Button } from "@/components/ui/Button";

const init: FormState = {};

export function FormMessage({ state }: { state: FormState }) {
  if (!state.message) return null;
  return (
    <p role={state.ok ? "status" : "alert"} className={cn("border-l-2 px-4 py-3 text-sm", state.ok ? "border-olive bg-cream" : "border-burgundy bg-cream text-burgundy")}>
      {state.message}
    </p>
  );
}

/** Sign in / create account, with a sliding switch between the two. */
export function AuthPanel({ next = "/account", notice }: { next?: string; notice?: string }) {
  const [mode, setMode] = useState<"in" | "up">("in");
  return (
    <div className="mx-auto w-full max-w-md">
      <div role="tablist" aria-label="Sign in or create an account" className="relative mb-10 grid grid-cols-2 border-b border-espresso/15">
        {(["in", "up"] as const).map((m) => (
          <button key={m} role="tab" aria-selected={mode === m} type="button" onClick={() => setMode(m)} className={cn("eyebrow relative py-4 transition-colors", mode === m ? "text-espresso" : "text-stone hover:text-espresso")}>
            {m === "in" ? "Sign in" : "Create account"}
            {mode === m && <motion.span layoutId="auth-tab" className="absolute inset-x-0 -bottom-px h-0.5 bg-espresso" />}
          </button>
        ))}
      </div>
      {notice && <p className="mb-6 border-l-2 border-olive bg-cream px-4 py-3 text-sm">{notice}</p>}
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={mode} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}>
          {mode === "in" ? <SignInForm next={next} /> : <RegisterForm next={next} />}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

function SignInForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState(login, init);
  return (
    <form action={action} noValidate className="space-y-5">
      <input type="hidden" name="next" value={next} />
      <Field label="Email" name="email" type="email" autoComplete="email" required defaultValue={state.values?.email} error={state.errors?.email} />
      <Field label="Password" name="password" type="password" autoComplete="current-password" required error={state.errors?.password} />
      <FormMessage state={state} />
      <Button type="submit" disabled={pending} className="w-full" arrow={!pending}>{pending ? "Signing in…" : "Sign in"}</Button>
      <p className="text-center text-sm">
        <Link href="/account/reset" className="link-draw text-stone">Forgotten your password?</Link>
      </p>
    </form>
  );
}

function RegisterForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState(register, init);
  return (
    <form action={action} noValidate className="space-y-5">
      <input type="hidden" name="next" value={next} />
      <Field label="Full name" name="name" autoComplete="name" required defaultValue={state.values?.name} error={state.errors?.name} />
      <Field label="Email" name="email" type="email" autoComplete="email" required defaultValue={state.values?.email} error={state.errors?.email} />
      <Field label="Phone (optional)" name="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="024 123 4567" defaultValue={state.values?.phone} error={state.errors?.phone} hint="Used to prefill checkout" />
      <Field label="Password" name="password" type="password" autoComplete="new-password" required minLength={8} error={state.errors?.password} hint="At least 8 characters" />
      <FormMessage state={state} />
      <Button type="submit" disabled={pending} className="w-full" arrow={!pending}>{pending ? "Creating account…" : "Create account"}</Button>
      <p className="text-center text-xs text-stone">
        By creating an account you agree to our <Link href="/terms" className="underline">terms</Link> and <Link href="/privacy" className="underline">privacy policy</Link>.
      </p>
    </form>
  );
}

export function RequestResetForm() {
  const [state, action, pending] = useActionState(requestReset, init);
  if (state.ok) return <FormMessage state={state} />;
  return (
    <form action={action} noValidate className="space-y-5">
      <Field label="Email" name="email" type="email" autoComplete="email" required defaultValue={state.values?.email} error={state.errors?.email} />
      <FormMessage state={state} />
      <Button type="submit" disabled={pending} className="w-full" arrow={!pending}>{pending ? "Sending…" : "Send reset link"}</Button>
    </form>
  );
}

export function NewPasswordForm({ email, token }: { email: string; token: string }) {
  const [state, action, pending] = useActionState(resetPassword, init);
  return (
    <form action={action} noValidate className="space-y-5">
      <input type="hidden" name="email" value={email} />
      <input type="hidden" name="token" value={token} />
      <p className="text-sm text-stone">Setting a new password for <strong className="text-espresso">{email}</strong>.</p>
      <Field label="New password" name="password" type="password" autoComplete="new-password" required minLength={8} error={state.errors?.password} hint="At least 8 characters" />
      <FormMessage state={state} />
      {state.message && (
        <p className="text-sm"><Link href="/account/reset" className="link-draw">Ask for a new link</Link></p>
      )}
      <Button type="submit" disabled={pending} className="w-full" arrow={!pending}>{pending ? "Saving…" : "Save new password"}</Button>
    </form>
  );
}
