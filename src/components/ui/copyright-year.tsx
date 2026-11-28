"use client";

import { Copyright } from "lucide-react";
import { useEffect, useState } from "react";

export function CopyrightYear() {
  const [year, setYear] = useState<number | null>(null);

  useEffect(() => {
    setYear(new Date().getFullYear());
  }, []);

  return (
    <div className="flex gap-1 items-center">
      <Copyright size="12" />
      {year ?? "2026"} All rights reserved.
    </div>
  );
}
