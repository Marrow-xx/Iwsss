import { RoomInProgress } from "@/components/layout/RoomInProgress";

export const metadata = { title: "Contact" };

export default function Page() {
  return <RoomInProgress title="Say" italic="hello" phase={4} description="Contact form, store details, delivery areas and frequently asked questions." />;
}
