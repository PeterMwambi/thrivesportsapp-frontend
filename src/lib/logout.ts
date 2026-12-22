import type { AppRouterInstance } from "next/dist/shared/lib/app-router-context.shared-runtime";

import { logout } from "@/src/lib/auth";
import { ToastNotify } from "../components/ui/toast";

interface HandleLogoutOptions {
  router: AppRouterInstance;
  setLoggingOut: (value: boolean) => void;
}

export async function handleLogout({
  router,
  setLoggingOut
}: HandleLogoutOptions): Promise<void> {
  try {
    setLoggingOut(true);

    await logout();

    ToastNotify.success("You have been logged out successfully.");

    router.replace("/login");
    router.refresh();
  } catch {
    ToastNotify.error("Unable to log out. Please try again.");
  } finally {
    setLoggingOut(false);
  }
}
