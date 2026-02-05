import ManualShipmentsAdmin from "@/components/ManualShipments/ManualShipmentsAdmin";
import ProtectedRoute from "@/components/ui/ProtectedRoute";

export default function ManualShipmentsAdminPage() {
  return (
    <ProtectedRoute requiredRole="admin">
      <ManualShipmentsAdmin />
    </ProtectedRoute>
  );
}


