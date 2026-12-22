import { Suspense } from "react";

import Coaches from "./index";
import CoachesSkeleton from "./skeleton";

export const instant = false;

export default function CoachesPage() {
  return (
    <Suspense fallback={<CoachesSkeleton />}>
      <Coaches />
    </Suspense>
  );
}
