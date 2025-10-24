import DeviceRequestsContent from "@/components/RequestedDevices/DeviceRequestsContent";
import ProtectedRoute from "@/components/ui/ProtectedRoute";
import Sidebar from "@/components/ui/Sidebar/Sidebar";
import { ScrollArea } from "@/components/ui/scroll-area";
import Topbar from "@/components/ui/Topbar/Topbar";

export default function RequestedDevicesPage() {
  return (
    <ProtectedRoute>
      <main className="flex overflow-hidden h-screen bg-primary-light">
        <Sidebar />

        <div className="w-full">
          <Topbar />
          <ScrollArea className="h-[calc(100dvh-64px)] w-full">
            <section className="p-6">
              <DeviceRequestsContent />
            </section>
          </ScrollArea>
        </div>
      </main>
    </ProtectedRoute>
  );
}
