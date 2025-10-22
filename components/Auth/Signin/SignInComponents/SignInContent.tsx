export default function SignInContent() {
  return (
    <div className="w-1/2 px-12 flex items-center justify-center">
      <div className="text-center space-y-6">
        <div className="space-y-4 flex flex-col items-center justify-center">
          <h1 className="text-[32px] leading-[40px] font-bold text-primary-dark">
            Welcome back to RemoAsset
          </h1>
          <p className="text-gray-graphite text-[18px] leading-[26px] max-w-md">
            Sign in to your account to continue managing your devices and teams
            with ease.
          </p>
        </div>

        <div className="border border-primary-orange p-4 rounded-3xl">
          <div className="space-y-3">
            <h3 className="text-lg font-semibold text-gray-900">
              Secure Access
            </h3>
            <div className="flex justify-center items-center">
              <p className="text-gray-600 text-sm w-[70%] text-center">
                Your account is protected with enterprise-grade security
                features including multi-factor authentication.
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 text-sm">
          <div className="border border-primary-orange p-4 rounded-3xl text-primary-dark flex flex-col justify-center items-center">
            <h4 className="font-semibold">Device Management</h4>
            <p>Track and manage all your company devices</p>
          </div>
          <div className="border border-primary-orange p-4 rounded-3xl text-primary-dark flex flex-col justify-center items-center">
            <h4 className="font-semibold">Team Collaboration</h4>
            <p>Streamline onboarding and offboarding</p>
          </div>
        </div>
      </div>
    </div>
  );
}
