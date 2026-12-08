"use client";
import { useState } from "react";
import { Button } from "@/components/ui/Button";

export function PayAgain({ number, token }: { number: string; token: string }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  return (
    <div>
      <Button
        arrow
        disabled={busy}
        onClick={async () => {
          setBusy(true);
          setErr("");
          const res = await fetch(`/api/orders/${number}/pay`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ t: token }) });
          const data = await res.json().catch(() => ({}));
          if (data.redirect) window.location.href = data.redirect;
          else { setErr(data.error ?? "Please try again."); setBusy(false); }
        }}
      >
        {busy ? "Opening payment…" : "Pay now"}
      </Button>
      {err && <p role="alert" className="mt-3 text-sm text-burgundy">{err}</p>}
    </div>
  );
}
