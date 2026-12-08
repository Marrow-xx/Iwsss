import { cn } from "@/lib/cn";
import type { ComponentProps } from "react";

export function Field({ label, error, className, hint, ...input }: ComponentProps<"input"> & { label: string; error?: string; hint?: string }) {
  const id = input.id ?? input.name;
  return (
    <label htmlFor={id} className={cn("block", className)}>
      <span className="eyebrow mb-2 block text-stone">{label}{input.required && <span aria-hidden className="text-terracotta"> *</span>}</span>
      <input
        id={id}
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-err` : undefined}
        className={cn("w-full border bg-ivory px-4 py-3.5 text-base outline-none transition-colors focus:border-espresso", error ? "border-burgundy" : "border-espresso/20")}
        {...input}
      />
      {hint && !error && <span className="mt-1.5 block text-xs text-stone">{hint}</span>}
      {error && <span id={`${id}-err`} className="mt-1.5 block text-xs text-burgundy">{error}</span>}
    </label>
  );
}
