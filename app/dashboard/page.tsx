import ProtectedRoute from "@/components/ProtectedRoute";
import DesktopOnlyGuard from "@/components/DesktopOnlyGuard";
import DevToolsGuard from "@/components/DevToolsGuard";
import StudentDashboard from "@/features/student/components/StudentDashboard";

export default function DashboardPage() {
  return (
    <ProtectedRoute allowedRole="student">
      <DesktopOnlyGuard>
        <DevToolsGuard>
          <StudentDashboard />
        </DevToolsGuard>
      </DesktopOnlyGuard>
    </ProtectedRoute>
  );
}
