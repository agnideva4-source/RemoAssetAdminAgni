import CustomRequests from "@/components/CustomRequests/CustomRequests";
import ProtectedRoute from "@/components/ui/ProtectedRoute";

export default function CustomRequestsPage() {
  return (
    <ProtectedRoute>
      <CustomRequests />
    </ProtectedRoute>
  );
}
