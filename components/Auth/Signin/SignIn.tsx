"use client";
import SignInContent from "./SignInComponents/SignInContent";
import SignInForm from "./SignInComponents/SignInForm";
import AuthFooter from "../AuthFooter/AuthFooter";

export default function SignIn() {
  return (
    <div className="w-screen ">
      <div className="flex justify-center items-center p-15">
        <SignInContent />
        <SignInForm />
      </div>

      <AuthFooter />
    </div>
  );
}
