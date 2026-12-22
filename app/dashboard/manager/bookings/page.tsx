import { CalendarDays } from "lucide-react";

import { PagePlaceholder } from "@/components/dashboard/page-placeholder";

export default function ManagerBookingsPage() {
  return (
    <PagePlaceholder
      title="Booking Requests"
      description="Review and respond to customer booking requests here. This page is a placeholder and will be implemented in a later step."
      icon={CalendarDays}
    />
  );
}
