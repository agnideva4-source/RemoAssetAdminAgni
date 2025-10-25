import Sidebar from "@/components/ui/Sidebar/Sidebar";
import "../globals.css";
import { ScrollArea } from "@/components/ui/scroll-area";
import Topbar from "@/components/ui/Topbar/Topbar";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <main className="flex overflow-hidden h-screen bg-primary-light">
      <Sidebar />
      <div className="w-full">
        <Topbar />
        <ScrollArea className="h-[calc(100dvh-64px)] w-full">
          <section className="p-6">{children}</section>
        </ScrollArea>
      </div>
    </main>
  );
}
