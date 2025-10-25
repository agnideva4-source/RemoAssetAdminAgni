import "@/lib/config/amplify";
import { useSignInStore } from "@/lib/stores/useSignInStore";
import SignInFormFields from "./SignInFormFields";
import SignInMFAVerification from "./SignInMFAVerification";
import SignInNewPasswordRequired from "./SignInNewPasswordRequired";
import SignInSuccess from "./SignInSuccess";

export default function SignInForm() {
  const {
    showMFAVerification,
    showNewPasswordRequired,
    showSuccess,
    getUserEmail,
    resetToSignIn,
  } = useSignInStore();

  const handleBackToSignIn = () => {
    resetToSignIn();
  };

  return (
    <div className="w-screen h-screen px-12 flex justify-center items-center">
      <div className="bg-white rounded-2xl border p-8">
        {showSuccess ? (
          <SignInSuccess email={getUserEmail()} />
        ) : showNewPasswordRequired ? (
          <SignInNewPasswordRequired
            email={getUserEmail()}
            onNewPasswordSuccess={() => {
              // This will be handled by the component itself
            }}
            onBackToSignIn={handleBackToSignIn}
          />
        ) : showMFAVerification ? (
          <SignInMFAVerification
            email={getUserEmail()}
            onBackToSignIn={handleBackToSignIn}
          />
        ) : (
          <SignInFormFields />
        )}
      </div>
    </div>
  );
}
