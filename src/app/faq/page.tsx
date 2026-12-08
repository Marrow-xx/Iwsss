import { RoomInProgress } from "@/components/layout/RoomInProgress";

export const metadata = { title: "FAQ" };

export default function Page() {
  return <RoomInProgress title="Questions," italic="answered" phase={4} description="Answers about orders, payments, delivery and returns." />;
}
