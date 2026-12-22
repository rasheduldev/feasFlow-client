import { Package } from "lucide-react";

import { PagePlaceholder } from "@/components/dashboard/page-placeholder";

export default function ManagerPackagesPage() {
  return (
    <PagePlaceholder
      title="My Packages"
      description="Create and manage your catering packages here. This page is a placeholder and will be implemented in a later step."
      icon={Package}
    />
  );
}
