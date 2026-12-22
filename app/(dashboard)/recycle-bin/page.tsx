import { Suspense } from "react";

import RecycleBin from "./index";
import RecycleBinSkeleton from "./skeleton";

export const instant = false;

export default function RecycleBinPage() {
  return (
    <Suspense fallback={<RecycleBinSkeleton />}>
      <RecycleBin />
    </Suspense>
  );
}
