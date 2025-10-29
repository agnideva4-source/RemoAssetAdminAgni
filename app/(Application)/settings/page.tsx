import Settings from "@/components/Settings/Settings";
import ProtectedRoute from "@/components/ui/ProtectedRoute";

export default function SettingsPage() {
  return (
    <ProtectedRoute>
      <Settings />
    </ProtectedRoute>
  );
}

