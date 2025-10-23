import type { SignInContentProps } from "@/lib/interface/auth";

export default function SignInContent({
  showMFAVerification,
  showNewPasswordRequired,
  showSuccess,
}: SignInContentProps) {
  if (showSuccess) {
    return (
      <div className="w-1/2 px-12 flex items-center justify-center">
        <div className="text-center space-y-6">
          <div className="space-y-4">
            <h1 className="text-[32px] leading-[40px] font-bold text-dark-text-inverse">
              Welcome back!
            </h1>
            <p className="text-gray-graphite text-[18px] leading-[26px] max-w-md">
              You're all set to manage your devices and teams efficiently.
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (showNewPasswordRequired) {
    return (
      <div className="w-1/2 px-12 flex items-center justify-center">
        <div className="text-center space-y-6">
          <div className="space-y-4">
            <h1 className="text-[32px] leading-[40px] font-bold text-dark-text-inverse">
              Set New Password
            </h1>
            <p className="text-gray-graphite text-[18px] leading-[26px] max-w-md">
              Your admin account requires a new password to be set. This is a
              security measure to ensure your account is properly configured.
            </p>
          </div>

          <div className="bg-amber-50 rounded-lg p-6">
            <div className="space-y-3">
              <h3 className="text-lg font-semibold text-amber-900">
                Password Setup Required
              </h3>
              <p className="text-amber-700 text-sm">
                For security reasons, you need to set a new password for your
                admin account. Please choose a strong password that meets the
                requirements.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (showMFAVerification) {
    return (
      <div className="w-1/2 px-12 flex items-center justify-center">
        <div className="text-center space-y-6">
          <div className="space-y-4">
            <h1 className="text-[32px] leading-[40px] font-bold text-dark-text-inverse">
              Almost there
            </h1>
            <p className="text-gray-graphite text-[18px] leading-[26px] max-w-md">
              Just one more step to secure your account and complete the sign in
              process.
            </p>
          </div>

          <div className="bg-blue-50 rounded-lg p-6">
            <div className="space-y-3">
              <h3 className="text-lg font-semibold text-blue-900">
                Multi-Factor Authentication
              </h3>
              <p className="text-blue-700 text-sm">
                We've sent a verification code to your email. This extra step
                helps keep your account secure.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-1/2 px-12 flex items-center justify-center">
      <div className="text-center space-y-6">
        <div className="space-y-4 flex flex-col items-center justify-center">
          <h1 className="text-[32px] leading-[40px] font-bold text-dark-text-inverse">
            RemoAsset Admin Portal
          </h1>
          <p className="text-gray-graphite text-[18px] leading-[26px] max-w-md">
            Sign in to your admin account to continue managing your devices and
            teams with ease.
          </p>
        </div>

        <div className="border border-primary-orange p-4 rounded-3xl">
          <div className="space-y-3">
            <h3 className="text-lg font-semibold text-gray-900">
              Admin Security
            </h3>
            <div className="flex justify-center items-center">
              <p className="text-gray-600 text-sm w-[70%] text-center">
                Your admin portal is protected with enterprise-grade security
                features including AWS Cognito authentication and multi-factor
                authentication.
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 text-sm">
          <div className="border border-primary-orange p-4 rounded-3xl text-dark-text-inverse flex flex-col justify-center items-center">
            <h4 className="font-semibold">Device Management</h4>
            <p>Track and manage all your company devices</p>
          </div>
          <div className="border border-primary-orange p-4 rounded-3xl text-dark-text-inverse flex flex-col justify-center items-center">
            <h4 className="font-semibold">Team Collaboration</h4>
            <p>Streamline onboarding and offboarding</p>
          </div>
        </div>
      </div>
    </div>
  );
}
