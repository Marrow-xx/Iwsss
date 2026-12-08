import Link from "next/link";
import { cn as clsx } from "@/lib/cn";
import type { ComponentProps, ReactNode } from "react";
import { RollText } from "@/components/motion/RollText";
import { ArrowIcon } from "./Icons";

type Variant = "solid" | "outline" | "ghost";

const styles: Record<Variant, string> = {
  solid: "bg-espresso text-ivory hover:bg-burgundy",
  outline: "border border-espresso/70 text-espresso hover:bg-espresso hover:text-ivory",
  ghost: "text-espresso",
};

const base =
  "group inline-flex items-center justify-center gap-3 px-7 py-4 eyebrow transition-colors duration-500 disabled:opacity-40 disabled:pointer-events-none";

interface Common {
  variant?: Variant;
  children: string;
  arrow?: boolean;
  className?: string;
  icon?: ReactNode;
}

export function Button({ variant = "solid", children, arrow, className, icon, ...rest }: Common & Omit<ComponentProps<"button">, "children">) {
  return (
    <button className={clsx(base, styles[variant], className)} {...rest}>
      {icon}
      <RollText>{children}</RollText>
      {arrow && <ArrowIcon className="transition-transform duration-500 group-hover:translate-x-1" width={16} />}
    </button>
  );
}

export function ButtonLink({ variant = "solid", children, arrow, className, href, ...rest }: Common & { href: string } & Omit<ComponentProps<typeof Link>, "children" | "href">) {
  return (
    <Link href={href} className={clsx(base, styles[variant], className)} {...rest}>
      <RollText>{children}</RollText>
      {arrow && <ArrowIcon className="transition-transform duration-500 group-hover:translate-x-1" width={16} />}
    </Link>
  );
}
