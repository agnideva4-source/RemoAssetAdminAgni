"use client";
import { useSignInStore } from "@/lib/stores/useSignInStore";
import AuthFooter from "./AuthFooter";
import SignInContent from "./SignInComponents/SignInContent";
import SignInForm from "./SignInComponents/SignInForm";

export default function SignIn() {
  const { showMFAVerification, showNewPasswordRequired, showSuccess } =
    useSignInStore();

  return (
    <div className="w-screen ">
      <div className="flex justify-center items-center p-15">
        <SignInContent
          showMFAVerification={showMFAVerification}
          showNewPasswordRequired={showNewPasswordRequired}
          showSuccess={showSuccess}
        />
        <SignInForm />
      </div>

      <AuthFooter />
    </div>
  );
}
