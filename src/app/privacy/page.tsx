import { RoomInProgress } from "@/components/layout/RoomInProgress";

export const metadata = { title: "Privacy" };

export default function Page() {
  return <RoomInProgress title="Privacy" italic="policy" phase={4} description="How we collect, use and protect your information." />;
}
