import { RoomInProgress } from "@/components/layout/RoomInProgress";

export const metadata = { title: "About" };

export default function Page() {
  return <RoomInProgress title="Our" italic="story" phase={3} description="An editorial brand story with rolling hover text and flipping photographs that turn to reveal the details behind each piece." />;
}
