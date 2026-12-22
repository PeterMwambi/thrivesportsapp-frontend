import type { ReactNode } from "react";

import Header from "./header";
import Breadcrumb from "@/src/components/navigation/breadcrumb";
import { ResourceActions } from "@/src/components/resource-list/actions";

interface ResourceViewLayoutProps {
  title: string;
  subtitle?: string;
  backHref: string;
  onEdit?: () => void;
  onDelete?: () => void;
  children: ReactNode;
  onExport?: () => void;
}

export default function ResourceViewLayout({
  title,
  subtitle,
  backHref,
  onEdit,
  onDelete,
  onExport,
  children
}: ResourceViewLayoutProps) {
  return (
    <div className="space-y-6 px-4 pb-4 lg:pl-4 lg:pr-8">
      <div className="flex flex-col min-w-0 items-start justify-between gap-3">
        <Breadcrumb className="text-sm sm:hidden" />
        <div className="flex w-full mt-3 sm:mt-0 items-start justify-between gap-3 sm:flex-row sm:items-center">
          <div className="flex min-w-0 flex-col gap-4">
            <Header title={title} subtitle={subtitle} />
          </div>

          <ResourceActions
            label={title}
            backHref={backHref}
            onEdit={onEdit}
            onDelete={onDelete}
            onExport={onExport}
            variant="view"
          />
        </div>
      </div>

      {children}
    </div>
  );
}
