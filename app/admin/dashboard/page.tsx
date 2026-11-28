import type { Metadata } from "next";
import DashboardClient from ".";

export const metadata: Metadata = {
  title: "Dashboard"
};

export const instant = false;

export default function DashboardPage() {
  return <DashboardClient />;
}
