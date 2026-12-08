import { RoomInProgress } from "@/components/layout/RoomInProgress";

export const metadata = { title: "Media" };

export default function Page() {
  return <RoomInProgress title="The" italic="screening room" phase={3} description="A cinematic ribbon of campaign films, product demos and lifestyle stories, with hover previews and full-screen playback." />;
}
