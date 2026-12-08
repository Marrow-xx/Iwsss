import type { Metadata } from "next";
import Link from "next/link";
import { SplitText } from "@/components/motion/SplitText";
import { NewPasswordForm, RequestResetForm } from "@/components/account/AuthForms";

export const metadata: Metadata = { title: "Reset password", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function ResetPage({ searchParams }: { searchParams: Promise<{ email?: string; token?: string }> }) {
  const { email, token } = await searchParams;
  const setting = !!(email && token);
  return (
    <div className="px-5 pb-32 pt-28 md:px-10 md:pt-36">
      <div className="mx-auto max-w-md">
        <p className="eyebrow mb-4 text-terracotta">Your account</p>
        <SplitText as="h1" trigger="load" text={setting ? "A new\npassword" : "Forgotten\npassword"} className="text-headline font-serif" lineClasses={[undefined, "italic"]} />
        <p className="mb-10 mt-6 text-charcoal">
          {setting ? "Choose a new password. You'll be signed in straight after." : "Enter the email you registered with and we'll send you a link to set a new password."}
        </p>
        {setting ? <NewPasswordForm email={email} token={token} /> : <RequestResetForm />}
        <p className="mt-10 text-sm"><Link href="/account" className="link-draw text-stone">Back to sign in</Link></p>
      </div>
    </div>
  );
}
