export interface SignUpData {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  company: string;
  userId?: string;
  password?: string;
}

export interface CognitoSignUpData extends SignUpData {
  password: string;
}

export interface SignUpState {
  signUpData: Partial<SignUpData>;

  dataTimestamp?: number;

  showVerification: boolean;
  showSuccess: boolean;

  isLoading: boolean;
  isResending: boolean;

  setSignUpData: (data: Partial<SignUpData>) => void;
  setShowVerification: (show: boolean) => void;
  setShowSuccess: (show: boolean) => void;
  setIsLoading: (loading: boolean) => void;
  setIsResending: (resending: boolean) => void;

  resetToSignUp: () => void;
  resetAll: () => void;
  clearSensitiveData: () => void;

  getUserEmail: () => string;
  getUserFirstName: () => string;
  getUserId: () => string;
  getUserPassword: () => string;
}

export interface OTPVerificationProps {
  email: string;
  onBackToSignup: () => void;
}

export interface SignUpSuccessProps {
  email: string;
  firstName: string;
}

export interface SignUpContentProps {
  showVerification: boolean;
  showSuccess: boolean;
}

export interface SignUpFormProps {
  showVerification: boolean;
  setShowVerification: (showVerification: boolean) => void;
  showSuccess: boolean;
  setShowSuccess: (showSuccess: boolean) => void;
}

export interface FooterLink {
  label: string;
  href?: string;
  onClick?: () => void;
}

export interface FooterSection {
  title: string;
  links: FooterLink[];
}

export interface AuthFooterProps {
  sections?: FooterSection[];
  showLogo?: boolean;
  logoColor?: string;
  description?: string;
  className?: string;
}

export interface SignInData {
  email: string;
}

export interface SignInState {
  signInData: Partial<SignInData>;

  dataTimestamp?: number;

  showMFAVerification: boolean;
  showNewPasswordRequired: boolean;
  showSuccess: boolean;

  isLoading: boolean;
  isResending: boolean;

  setSignInData: (data: Partial<SignInData>) => void;
  setShowMFAVerification: (show: boolean) => void;
  setShowNewPasswordRequired: (show: boolean) => void;
  setShowSuccess: (show: boolean) => void;
  setIsLoading: (loading: boolean) => void;
  setIsResending: (resending: boolean) => void;

  resetToSignIn: () => void;
  resetAll: () => void;
  clearPersistedData: () => void;

  getUserEmail: () => string;
}

export interface SignInMFAVerificationProps {
  email: string;
  onVerificationSuccess: () => void;
  onBackToSignIn: () => void;
}

export interface SignInNewPasswordRequiredProps {
  email: string;
  onNewPasswordSuccess: () => void;
  onBackToSignIn: () => void;
}

export interface SignInSuccessProps {
  email: string;
}

export interface SignInContentProps {
  showMFAVerification: boolean;
  showNewPasswordRequired: boolean;
  showSuccess: boolean;
}
