import { CalendarDays } from "lucide-react";

import { PagePlaceholder } from "@/components/dashboard/page-placeholder";

export default function ManagerEventsPage() {
  return (
    <PagePlaceholder
      title="Confirmed Events"
      description="Track confirmed events and update service progress here. This page is a placeholder and will be implemented in a later step."
      icon={CalendarDays}
    />
  );
}
