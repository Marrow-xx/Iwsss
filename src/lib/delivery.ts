/**
 * Delivery options and fees. SAMPLE VALUES: the store owner sets the
 * real fees and timings here (and from phase 7, in the admin).
 */
export const regions = [
  "Greater Accra", "Ashanti", "Central", "Eastern", "Western", "Western North", "Volta", "Oti",
  "Bono", "Bono East", "Ahafo", "Northern", "Savannah", "North East", "Upper East", "Upper West",
] as const;
export type Region = (typeof regions)[number];

export type DeliveryMethodId = "standard" | "express" | "pickup";

export interface DeliveryMethod {
  id: DeliveryMethodId;
  label: string;
  description: string;
  /** pesewas */
  fee: number;
  eta: string;
}

const zone = (r: Region) =>
  r === "Greater Accra" ? "accra" : ["Ashanti", "Central", "Eastern", "Western", "Volta", "Bono", "Ahafo", "Western North", "Bono East", "Oti"].includes(r) ? "south" : "north";

/** Methods available for a region, with fees. */
export function deliveryMethods(region: Region | ""): DeliveryMethod[] {
  const list: DeliveryMethod[] = [];
  if (!region) return list;
  const z = zone(region);
  list.push({
    id: "standard",
    label: "Standard delivery",
    description: "Tracked courier to your door",
    fee: z === "accra" ? 4000 : z === "south" ? 7000 : 10000,
    eta: z === "accra" ? "1–2 working days" : z === "south" ? "2–4 working days" : "3–5 working days",
  });
  if (z === "accra") list.push({ id: "express", label: "Same-day express", description: "Order before 12 noon", fee: 8000, eta: "Today" });
  list.push({ id: "pickup", label: "Pick up", description: "Collect from us; we'll message you when it's ready", fee: 0, eta: "Ready in 1 working day" });
  return list;
}

export function deliveryFee(region: Region, method: DeliveryMethodId) {
  return deliveryMethods(region).find((m) => m.id === method);
}
