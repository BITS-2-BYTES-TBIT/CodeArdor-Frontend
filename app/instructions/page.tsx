import ProtectedRoute from "@/components/ProtectedRoute";
import DesktopOnlyGuard from "@/components/DesktopOnlyGuard";
import DevToolsGuard from "@/components/DevToolsGuard";
import ExamInstructions from "@/features/exam/components/ExamInstructions";

export default function InstructionsPage() {
  return (
    <ProtectedRoute allowedRole="student">
      <DesktopOnlyGuard>
        <DevToolsGuard>
          <ExamInstructions />
        </DevToolsGuard>
      </DesktopOnlyGuard>
    </ProtectedRoute>
  );
}
