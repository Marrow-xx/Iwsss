import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/cn";
import { formatGHS } from "@/lib/money";
import { currentUser } from "@/lib/auth/session";
import { listOrders } from "@/lib/orders/repository";
import type { OrderStatus } from "@/lib/orders/types";
import { deleteAddress, setDefaultAddress } from "./actions";
import { SplitText } from "@/components/motion/SplitText";
import { AuthPanel } from "@/components/account/AuthForms";
import { AddressForm, DetailsForm, PasswordForm, SignOutButton, SignedInPing } from "@/components/account/AccountForms";
import { WishlistView } from "@/components/checkout/WishlistView";
import { ButtonLink } from "@/components/ui/Button";

export const metadata: Metadata = { title: "Account", robots: { index: false } };
export const dynamic = "force-dynamic";

const tabs = [
  { id: "orders", label: "Orders" },
  { id: "addresses", label: "Addresses" },
  { id: "wishlist", label: "Wishlist" },
  { id: "details", label: "Details" },
] as const;
type Tab = (typeof tabs)[number]["id"];

const statusLabel: Record<OrderStatus, string> = {
  PENDING_PAYMENT: "Awaiting payment",
  PAID: "Paid",
  PROCESSING: "Packing",
  SHIPPED: "On its way",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
  REFUNDED: "Refunded",
};

const dateFmt = new Intl.DateTimeFormat("en-GH", { day: "numeric", month: "short", year: "numeric", timeZone: "Africa/Accra" });

export default async function AccountPage({ searchParams }: { searchParams: Promise<{ tab?: string; next?: string; reset?: string }> }) {
  const sp = await searchParams;
  const user = await currentUser();

  if (!user) {
    const next = sp.next?.startsWith("/") && !sp.next.startsWith("//") ? sp.next : "/account";
    return (
      <div className="px-5 pb-32 pt-28 md:px-10 md:pt-36">
        <div className="mx-auto grid max-w-[1200px] gap-16 lg:grid-cols-2 lg:gap-24">
          <div>
            <p className="eyebrow mb-4 text-terracotta">Your account</p>
            <SplitText as="h1" trigger="load" text={"Welcome\nback"} className="text-display font-serif" lineClasses={[undefined, "italic"]} />
            <p className="mt-8 max-w-md text-charcoal">Sign in to follow your orders, keep your delivery addresses for a faster checkout, and see your wishlist on any device.</p>
            <ul className="mt-10 hidden space-y-3 text-sm text-stone lg:block">
              <li>— Order history and delivery progress</li>
              <li>— Saved addresses with GhanaPost GPS</li>
              <li>— A wishlist that follows you between phone and laptop</li>
            </ul>
          </div>
          <AuthPanel next={next} />
        </div>
      </div>
    );
  }

  const tab: Tab = tabs.some((t) => t.id === sp.tab) ? (sp.tab as Tab) : "orders";
  const orders = tab === "orders" ? await listOrders({ userId: user.id }) : [];
  const first = user.name.split(" ")[0];

  return (
    <div className="px-5 pb-32 pt-28 md:px-10 md:pt-36">
      <SignedInPing />
      <div className="mx-auto max-w-[1200px]">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="eyebrow mb-4 text-terracotta">{user.role === "ADMIN" ? "Store owner account" : "Your account"}</p>
            <SplitText as="h1" trigger="load" text={`Hello, ${first}`} className="text-headline font-serif" />
          </div>
          <SignOutButton />
        </div>
        {sp.reset && <p className="mt-6 border-l-2 border-olive bg-cream px-4 py-3 text-sm">Your password has been changed and you're signed in.</p>}
        {user.role === "ADMIN" && (
          <p className="mt-6 border-l-2 border-terracotta bg-cream px-4 py-3 text-sm">You're signed in as the store owner. The admin dashboard for products and orders comes in the next phase.</p>
        )}

        <nav aria-label="Account sections" className="sticky top-16 z-10 -mx-5 mt-12 overflow-x-auto border-b border-espresso/15 bg-ivory/95 px-5 backdrop-blur md:static md:mx-0 md:bg-transparent md:px-0 md:backdrop-blur-none">
          <ul className="flex gap-8">
            {tabs.map((t) => (
              <li key={t.id}>
                <Link href={`/account?tab=${t.id}`} scroll={false} aria-current={tab === t.id ? "page" : undefined} className={cn("eyebrow relative block whitespace-nowrap py-4", tab === t.id ? "text-espresso" : "text-stone hover:text-espresso")}>
                  {t.label}
                  {tab === t.id && <span className="absolute inset-x-0 -bottom-px h-0.5 bg-espresso" />}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <section className="mt-10">
          {tab === "orders" &&
            (orders.length === 0 ? (
              <div className="py-16 text-center">
                <p className="font-serif text-3xl italic text-stone">No orders yet.</p>
                <p className="mt-3 text-sm text-stone">Orders you place while signed in will appear here.</p>
                <ButtonLink href="/shop" arrow className="mt-8">Browse the shop</ButtonLink>
              </div>
            ) : (
              <ul className="divide-y divide-espresso/10 border-y border-espresso/10">
                {orders.map((o) => (
                  <li key={o.id}>
                    <Link href={`/order/${o.number}`} className="group flex items-center gap-4 py-6 md:gap-6">
                      <span className="flex shrink-0 -space-x-3">
                        {o.items.slice(0, 3).map((i, k) => (
                          <span key={i.productId + i.variantId} className={cn("product-tile relative h-16 w-14 overflow-hidden border-2 border-ivory", k > 0 && "hidden md:block")}>
                            <Image src={i.image} alt="" fill sizes="56px" className="object-contain p-1 mix-blend-multiply" unoptimized={i.image.endsWith(".svg")} />
                          </span>
                        ))}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block whitespace-nowrap font-serif text-xl leading-tight group-hover:text-terracotta md:text-2xl">{o.number}</span>
                        <span className="text-sm text-stone">
                          {dateFmt.format(new Date(o.createdAt))} · {(() => { const n = o.items.reduce((t, i) => t + i.quantity, 0); return `${n} ${n === 1 ? "item" : "items"}`; })()}
                        </span>
                      </span>
                      <span className="flex shrink-0 flex-col items-end gap-2 md:flex-row-reverse md:items-center md:gap-6">
                        <span className="font-serif text-xl tabular-nums md:w-28 md:text-right">{formatGHS(o.total)}</span>
                        <span className={cn("eyebrow whitespace-nowrap rounded-full px-3 py-1.5 text-[10px] md:text-xs", o.status === "PENDING_PAYMENT" ? "bg-sand" : o.status === "CANCELLED" ? "bg-burgundy/10 text-burgundy" : "bg-olive/15 text-olive")}>{statusLabel[o.status]}</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            ))}

          {tab === "addresses" && (
            <div className="space-y-8">
              {user.addresses.length > 0 && (
                <ul className="grid gap-4 md:grid-cols-2">
                  {user.addresses.map((a) => (
                    <li key={a.id} className={cn("flex flex-col border p-6", a.isDefault ? "border-espresso bg-cream" : "border-espresso/15")}>
                      {a.isDefault && <span className="eyebrow mb-3 text-terracotta">Default</span>}
                      <p className="font-serif text-2xl">{a.fullName}</p>
                      <p className="mt-2 text-sm leading-relaxed text-charcoal">
                        {a.line1}
                        {a.line2 && <><br />{a.line2}</>}
                        <br />{a.city}, {a.region}
                        {a.digitalAddress && <><br />GPS {a.digitalAddress}</>}
                        <br />{a.phone}
                      </p>
                      <div className="mt-auto flex gap-6 pt-6 text-sm">
                        {!a.isDefault && (
                          <form action={setDefaultAddress}>
                            <input type="hidden" name="id" value={a.id} />
                            <button className="link-draw">Make default</button>
                          </form>
                        )}
                        <form action={deleteAddress}>
                          <input type="hidden" name="id" value={a.id} />
                          <button className="link-draw text-burgundy">Delete</button>
                        </form>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
              {user.addresses.length === 0 && <p className="text-stone">No saved addresses yet. Your default address fills in checkout for you.</p>}
              <AddressForm defaultName={user.name} defaultPhone={user.phone} startOpen={user.addresses.length === 0} />
            </div>
          )}

          {tab === "wishlist" && <WishlistView embedded />}

          {tab === "details" && (
            <div className="grid gap-16 md:grid-cols-2">
              <div>
                <h2 className="mb-6 font-serif text-3xl">Your details</h2>
                <DetailsForm name={user.name} phone={user.phone} email={user.email} />
              </div>
              <div>
                <h2 className="mb-6 font-serif text-3xl">Password</h2>
                <PasswordForm />
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
