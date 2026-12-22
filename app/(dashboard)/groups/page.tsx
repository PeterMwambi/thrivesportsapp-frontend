import { Suspense } from "react";

import Groups from "./index";
import GroupsSkeleton from "./skeleton";

export const instant = false;

export default function GroupsPage() {
  return (
    <Suspense fallback={<GroupsSkeleton />}>
      <Groups />
    </Suspense>
  );
}
