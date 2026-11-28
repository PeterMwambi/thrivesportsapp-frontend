"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { LogOut, LoaderCircle } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/src/components/ui/button";
import { logout } from "@/src/lib/auth";

export default function DashboardClient() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleLogout() {
    try {
      setLoading(true);

      await logout();

      toast.success("You have been logged out successfully.");

      router.replace("/login");
      router.refresh();
    } catch {
      toast.error("Unable to log out. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col items-center justify-center gap-6 my-30">
      <h1 className="text-2xl font-bold">Welcome Admin</h1>

      <Button
        variant="outline"
        onClick={handleLogout}
        disabled={loading}
        className="border-border bg-background text-foreground transition-colors hover:border-destructive/30 hover:bg-destructive-light hover:text-destructive"
      >
        {loading ? (
          <LoaderCircle className="size-4 animate-spin" />
        ) : (
          <LogOut className="size-4" />
        )}

        {loading ? "Logging out..." : "Logout"}
      </Button>
    </div>
  );
}
