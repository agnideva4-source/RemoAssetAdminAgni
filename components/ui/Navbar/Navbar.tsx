"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/app/Providers/AuthProvider";
import { cognitoSignOut } from "@/lib/auth/cognito";
import { Button } from "../button";
import LogoImage from "../Logo/LogoImage";
import LogoLetter from "../Logo/LogoLetter";

export default function Navbar() {
  const { isLoggedIn, user } = useAuth();
  const router = useRouter();

  const handleSignOut = async () => {
    try {
      await cognitoSignOut();
      router.push("/signin");
    } catch (error) {
      console.error("Sign out error:", error);
    }
  };

  return (
    <nav className="w-screen flex justify-center items-center py-4 sticky top-0 z-50 bg-white px-15">
      <div className="flex justify-start items-center gap-[44px] w-3/4">
        <div className="flex justify-start items-center gap-2">
          <LogoImage />
          <LogoLetter textColor="#30282B" />
        </div>

        <div className="w-[2px] h-[33px] bg-gray-cloud" />

        <div className="flex justify-start items-center gap-[34px]">
          <Link
            href="/"
            className="text-[16px] leading-[24px] font-medium text-dark-text-inverse"
          >
            Onboarding
          </Link>
          <Link
            href="/"
            className="text-[16px] leading-[24px] font-medium text-dark-text-inverse"
          >
            IT Asset Management
          </Link>
          <Link
            href="/"
            className="text-[16px] leading-[24px] font-medium text-dark-text-inverse"
          >
            Offboarding
          </Link>
          <Link
            href="/"
            className="text-[16px] leading-[24px] font-medium text-dark-text-inverse"
          >
            Pricing
          </Link>
        </div>
      </div>

      <div className="w-1/4 flex justify-end items-center gap-2">
        {isLoggedIn && user ? (
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-700">
              Welcome, {user.firstName} {user.lastName}
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={handleSignOut}
              className="text-[16px] leading-[24px] h-[44px] rounded-lg"
            >
              Sign Out
            </Button>
          </div>
        ) : (
          <>
            <Link href="/signin">
              <Button
                variant={"outline"}
                className="text-[16px] leading-[24px] w-[125px] h-[44px] rounded-lg"
              >
                Sign In
              </Button>
            </Link>
            <Button className="text-[16px] leading-[24px] w-[147px] h-[44px] rounded-lg">
              Book a Demo
            </Button>
          </>
        )}
      </div>
    </nav>
  );
}
