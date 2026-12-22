import { CalendarDays } from "lucide-react";

import { PagePlaceholder } from "@/components/dashboard/page-placeholder";

export default function CustomerBookingsPage() {
  return (
    <PagePlaceholder
      title="My Bookings"
      description="Track your catering booking requests and event progress here. This page is a placeholder and will be implemented in a later step."
      icon={CalendarDays}
    />
  );
}
