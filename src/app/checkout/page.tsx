import { RoomInProgress } from "@/components/layout/RoomInProgress";

export const metadata = { title: "Checkout" };

export default function Page() {
  return <RoomInProgress title="Check" italic="out" phase={5} description="Delivery details and secure payment with Mobile Money (MTN, Telecel, AirtelTigo) or card through Paystack. Your bag is saved and will be waiting here." />;
}
