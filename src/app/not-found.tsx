import { RoomInProgress } from "@/components/layout/RoomInProgress";

export default function NotFound() {
  return <RoomInProgress title="Lost in" italic="the house" phase={0} description="This page doesn't exist. It may have moved, or the product may no longer be available." />;
}
