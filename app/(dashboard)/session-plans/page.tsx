import { Suspense } from "react";

import SessionPlans from "./index";
import SessionPlansSkeleton from "./skeleton";

export const instant = false;

export default function SessionPlansPage() {
  return (
    <Suspense fallback={<SessionPlansSkeleton />}>
      <SessionPlans />
    </Suspense>
  );
}
