import BuyBack from "@/components/BuyBack/BuyBack";
import ProtectedRoute from "@/components/ui/ProtectedRoute";

export default function BuyBackPage() {
  return (
    <ProtectedRoute>
      <BuyBack />
    </ProtectedRoute>
  );
}
