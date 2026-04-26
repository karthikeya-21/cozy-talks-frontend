import { ChatDashboard } from "@/components/chat/chat-dashboard";
import { AppShell } from "@/components/layout/app-shell";

export default function DashboardPage() {
  return (
    <AppShell>
      <ChatDashboard />
    </AppShell>
  );
}
