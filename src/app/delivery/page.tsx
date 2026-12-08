import { RoomInProgress } from "@/components/layout/RoomInProgress";

export const metadata = { title: "Delivery" };

export default function Page() {
  return <RoomInProgress title="Delivery" italic="information" phase={4} description="Delivery areas, fees and timings across Ghana." />;
}
