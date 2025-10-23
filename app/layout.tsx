import { ScrollArea } from "@/components/ui/scroll-area";
import Sidebar from "@/components/ui/Sidebar/Sidebar";
import Topbar from "@/components/ui/Topbar/Topbar";
import { Manrope } from "next/font/google";
import "./globals.css";

export const manrope = Manrope({
  subsets: ["latin"],
  weight: ["200", "300", "400", "500", "600", "700", "800"],
});

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${manrope.className} antialiased`}>
        <main className="flex overflow-hidden h-screen bg-primary-light">
          <Sidebar />

          <div className="w-full">
            <Topbar />
            <ScrollArea className="h-[calc(100dvh-64px)] w-full">
              {children}
            </ScrollArea>
          </div>
        </main>
      </body>
    </html>
  );
}
