import { Suspense } from "react";

import Terms from "./index";
import TermsSkeleton from "./skeleton";

export const instant = false;

export default function Page() {
  return (
    <Suspense fallback={<TermsSkeleton />}>
      <Terms />
    </Suspense>
  );
}
