import { AppShell } from "@/components/app-shell";
import { PlannerProvider } from "@/components/planner-context";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <PlannerProvider>
      <AppShell>{children}</AppShell>
    </PlannerProvider>
  );
}
