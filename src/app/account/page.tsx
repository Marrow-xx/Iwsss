import { RoomInProgress } from "@/components/layout/RoomInProgress";

export const metadata = { title: "Account" };

export default function Page() {
  return <RoomInProgress title="Your" italic="account" phase={6} description="Sign in or register to see your orders, saved addresses and wishlist." />;
}
