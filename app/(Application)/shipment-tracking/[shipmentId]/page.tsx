"use client";

import ShipmentDetail from "@/components/ShipmentTracking/ShipmentDetail";
import ProtectedRoute from "@/components/ui/ProtectedRoute";
import { useParams } from "next/navigation";

export default function ShipmentDetailPage() {
  const params = useParams();
  const shipmentId = params.shipmentId as string;

  return (
    <ProtectedRoute>
      <ShipmentDetail shipmentId={shipmentId} />
    </ProtectedRoute>
  );
}
