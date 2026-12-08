import { RoomInProgress } from "@/components/layout/RoomInProgress";

export const metadata = { title: "Collections" };

export default function Page() {
  return <RoomInProgress title="The" italic="collections" phase={3} description="Curated bundles shown in exploded view: bags, desk sets and gift sets come apart to show every piece, then zoom you straight into the collection." />;
}
