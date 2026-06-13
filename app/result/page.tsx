import ProtectedRoute from "@/components/ProtectedRoute";
import DesktopOnlyGuard from "@/components/DesktopOnlyGuard";
import DevToolsGuard from "@/components/DevToolsGuard";
import ExamResult from "@/features/exam/components/ExamResult";

export default function ResultPage() {
  return (
    <ProtectedRoute allowedRole="student">
      <DesktopOnlyGuard>
        <DevToolsGuard>
          <ExamResult />
        </DevToolsGuard>
      </DesktopOnlyGuard>
    </ProtectedRoute>
  );
}
