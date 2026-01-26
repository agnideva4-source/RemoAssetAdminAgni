import ShipmentTracking from "@/components/ShipmentTracking/ShipmentTracking";
import ProtectedRoute from "@/components/ui/ProtectedRoute";

export default function ShipmentTrackingPage() {
  return (
    <ProtectedRoute>
      <ShipmentTracking />
    </ProtectedRoute>
  );
}
