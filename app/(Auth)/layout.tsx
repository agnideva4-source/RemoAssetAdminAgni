import type { Metadata } from "next";
import "../globals.css";
import SmoothScroll from "../Providers/SmoothScroll";
import AuthLayoutContent from "./AuthLayoutContent";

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
    <AuthLayoutContent>
      <SmoothScroll>{children}</SmoothScroll>
    </AuthLayoutContent>
  );
}
