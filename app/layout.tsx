import type { Metadata } from "next";
import { manrope } from "@/fonts/manrope";
import { Toaster } from "sonner";
import "./globals.css";

export const metadata: Metadata = {
  title: "RemoAsset Admin",
  description: "Admin panel for RemoAsset device management platform",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${manrope.className} antialiased`}>
        {children}
        <Toaster />
      </body>
    </html>
  );
}
