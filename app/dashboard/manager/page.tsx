import { LayoutDashboard } from "lucide-react";

import { PagePlaceholder } from "@/components/dashboard/page-placeholder";

export default function ManagerOverviewPage() {
  return (
    <PagePlaceholder
      title="Manager Overview"
      description="Your packages, booking requests, and revenue summary will appear here. This page is a placeholder and will be implemented in a later step."
      icon={LayoutDashboard}
    />
  );
}
