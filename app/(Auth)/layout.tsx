import type { Metadata } from "next";
import "../globals.css";
import SmoothScroll from "../Providers/SmoothScroll";

export const metadata: Metadata = {
  title: "Remo Asset - Secure Authentication",
  description: "Remo Asset - Secure Authentication",
};

export default function AuthLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <main>
      <SmoothScroll>{children}</SmoothScroll>
    </main>
  );
}
