import { RoomInProgress } from "@/components/layout/RoomInProgress";

export const metadata = { title: "Gallery" };

export default function Page() {
  return <RoomInProgress title="The" italic="gallery" phase={3} description="A spiral gallery, an expanding image accordion and an image trail that follows your cursor (with swipe-friendly versions on phones)." />;
}
