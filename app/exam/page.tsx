import ProtectedRoute from "@/components/ProtectedRoute";
import DesktopOnlyGuard from "@/components/DesktopOnlyGuard";
import DevToolsGuard from "@/components/DevToolsGuard";
import ExamEngine from "@/features/exam/components/ExamEngine";

export default function ExamPage() {
  return (
    <ProtectedRoute allowedRole="student">
      <DesktopOnlyGuard>
        <DevToolsGuard>
          <ExamEngine />
        </DevToolsGuard>
      </DesktopOnlyGuard>
    </ProtectedRoute>
  );
}
