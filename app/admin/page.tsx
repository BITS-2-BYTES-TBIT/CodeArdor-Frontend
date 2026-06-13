import ProtectedRoute from "@/components/ProtectedRoute";
import AdminDashboard from "@/features/admin/components/AdminDashboard";

export default function AdminPage() {
	return (
		<ProtectedRoute allowedRole="admin">
			<AdminDashboard />
		</ProtectedRoute>
	);
}
