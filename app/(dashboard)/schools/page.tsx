import { Suspense } from "react";

import Schools from "./index";
import SchoolsSkeleton from "./skeleton";

export const instant = false;

export default function SchoolsPage() {
  return (
    <Suspense fallback={<SchoolsSkeleton />}>
      <Schools />
    </Suspense>
  );
}
