import { Suspense } from "react";

import Students from "./index";
import StudentsSkeleton from "./skeleton";

export const instant = false;

export default function Page() {
  return (
    <Suspense fallback={<StudentsSkeleton />}>
      <Students />
    </Suspense>
  );
}
