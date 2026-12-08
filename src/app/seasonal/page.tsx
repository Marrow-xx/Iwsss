import { RoomInProgress } from "@/components/layout/RoomInProgress";

export const metadata = { title: "Seasonal" };

export default function Page() {
  return <RoomInProgress title="Season" italic="swap" phase={3} description="Switch between seasons and watch the colours, photography and featured products change. Seasons are managed from the admin, never hard-coded." />;
}
