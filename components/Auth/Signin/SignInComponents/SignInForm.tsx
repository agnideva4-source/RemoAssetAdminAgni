import SignInFormFields from "./SignInFormFields";

export default function SignInForm() {
  return (
    <div className="w-1/2 px-12">
      <div className="bg-white rounded-2xl border border-primary-border p-8 shadow-lg">
        <SignInFormFields />
      </div>
    </div>
  );
}
