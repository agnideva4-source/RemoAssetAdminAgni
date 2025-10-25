import RequestedDevices from "@/components/RequestedDevices/RequestedDevices";
import ProtectedRoute from "@/components/ui/ProtectedRoute";

export default function RequestedDevicesPage() {
  return (
    <ProtectedRoute>
      <RequestedDevices />
    </ProtectedRoute>
  );
}
