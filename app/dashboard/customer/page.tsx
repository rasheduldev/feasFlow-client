import { LayoutDashboard } from "lucide-react";

import { PagePlaceholder } from "@/components/dashboard/page-placeholder";

export default function CustomerOverviewPage() {
  return (
    <PagePlaceholder
      title="Customer Overview"
      description="Your bookings, payments, and recent activity will appear here. This page is a placeholder and will be implemented in a later step."
      icon={LayoutDashboard}
    />
  );
}
