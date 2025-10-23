"use client";
import { usePathname } from "next/navigation";
import Navbar from "@/components/ui/Navbar/Navbar";

interface AuthLayoutContentProps {
  children: React.ReactNode;
}

export default function AuthLayoutContent({
  children,
}: AuthLayoutContentProps) {
  const pathname = usePathname();
  const isOnboardingPage = pathname.startsWith("/onboarding");

  return (
    <>
      {!isOnboardingPage && <Navbar />}
      {children}
    </>
  );
}
