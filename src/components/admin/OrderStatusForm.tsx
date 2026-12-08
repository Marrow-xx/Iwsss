"use client";
import { useActionState, useState } from "react";
import { setOrderStatus, type StatusState } from "@/app/admin/actions";
import { statusLabel } from "@/lib/orders/labels";
import type { OrderStatus } from "@/lib/orders/types";
import { cn } from "@/lib/cn";
import { Button } from "@/components/ui/Button";

const flow: OrderStatus[] = ["PENDING_PAYMENT", "PAID", "PROCESSING", "SHIPPED", "DELIVERED", "CANCELLED", "REFUNDED"];

export function OrderStatusForm({ number, status }: { number: string; status: OrderStatus }) {
  const [state, action, pending] = useActionState(setOrderStatus, {} as StatusState);
  const [next, setNext] = useState<OrderStatus>(status);
  const needsPaidConfirm = status === "PENDING_PAYMENT" && next !== "PENDING_PAYMENT" && next !== "CANCELLED";
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="number" value={number} />
      {/* Kept in a hidden field: React resets form fields after each submit */}
      <input type="hidden" name="status" value={next} />
      <label className="block">
        <span className="eyebrow mb-2 block text-stone">Status</span>
        <select aria-label="Status" value={next} onChange={(e) => setNext(e.target.value as OrderStatus)} className="w-full border border-espresso/20 bg-ivory px-4 py-3">
          {flow.map((s) => <option key={s} value={s}>{statusLabel[s]}</option>)}
        </select>
      </label>
      {needsPaidConfirm && (
        <label className="flex items-start gap-3 border-l-2 border-terracotta bg-ivory px-4 py-3 text-sm">
          <input type="checkbox" name="confirmPaid" value="1" className="mt-0.5 h-4 w-4 accent-espresso" />
          <span>I've received the money for this order outside the site (MoMo to the shop's number, cash, bank transfer).</span>
        </label>
      )}
      <label className="block">
        <span className="eyebrow mb-2 block text-stone">Note (optional)</span>
        <input name="note" placeholder="e.g. Sent with rider Kwame" className="w-full border border-espresso/20 bg-ivory px-4 py-3" />
      </label>
      {state.message && <p role={state.ok ? "status" : "alert"} className={cn("text-sm", state.ok ? "text-olive" : "text-burgundy")}>{state.message}</p>}
      <Button type="submit" disabled={pending} className="w-full">{pending ? "Saving…" : "Update order"}</Button>
    </form>
  );
}
