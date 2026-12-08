const fmt = new Intl.NumberFormat("en-GH", { style: "currency", currency: "GHS", minimumFractionDigits: 2 });

/** Formats pesewas as cedis, e.g. 245000 -> "GH₵2,450.00" */
export function formatGHS(pesewas: number) {
  return fmt.format(pesewas / 100);
}
