import {
  type ConfirmSignInInput,
  type ConfirmSignUpInput,
  confirmSignIn,
  confirmSignUp,
  fetchAuthSession,
  getCurrentUser,
  resendSignUpCode,
  type SignInInput,
  type SignUpInput,
  signIn,
  signOut,
  signUp,
} from "aws-amplify/auth";
import type { CognitoSignUpData } from "@/lib/interface/auth";

export type { CognitoSignUpData } from "@/lib/interface/auth";

// Check if we have real Cognito configuration (client-side check)
// Note: COGNITO_CLIENT_SECRET is server-side only and not checked here
const hasRealCognitoConfig =
  process.env.NEXT_PUBLIC_COGNITO_USER_POOL_ID &&
  process.env.NEXT_PUBLIC_COGNITO_USER_POOL_CLIENT_ID &&
  process.env.NEXT_PUBLIC_COGNITO_USER_POOL_ID !== "" &&
  process.env.NEXT_PUBLIC_COGNITO_USER_POOL_CLIENT_ID !== "" &&
  process.env.NEXT_PUBLIC_COGNITO_USER_POOL_CLIENT_ID !==
    "your-app-client-id-here";

// Role types matching backend
export type AdminRole = "SUPER_ADMIN" | "ADMIN";

export interface CognitoUser {
  userId: string;
  email: string;
  firstName: string;
  lastName: string;
  emailVerified: boolean;
  role: AdminRole;
  groups: string[];
}

export const cognitoSignUp = async (userData: CognitoSignUpData) => {
  try {
    const signUpInput: SignUpInput = {
      username: userData.email,
      password: userData.password,
      options: {
        userAttributes: {
          email: userData.email,
          given_name: userData.firstName,
          family_name: userData.lastName,
          ...(userData.phone && { phone_number: userData.phone }),
        },
      },
    };

    const { isSignUpComplete, userId, nextStep } = await signUp(signUpInput);

    return {
      isSignUpComplete,
      userId,
      nextStep,
      success: true,
    };
  } catch (error: unknown) {
    console.error("Cognito sign up error:", error);

    if (error instanceof Error) {
      const errorMessage = error.message.toLowerCase();

      if (
        errorMessage.includes("already exists") ||
        errorMessage.includes("duplicate") ||
        errorMessage.includes("user already exists") ||
        errorMessage.includes("username already exists") ||
        errorMessage.includes("usernameexists")
      ) {
        throw new Error(
          "An account with this email address already exists. Please try signing in instead.",
        );
      }

      if (
        errorMessage.includes("invalid email") ||
        errorMessage.includes("email format")
      ) {
        throw new Error("Please enter a valid email address.");
      }

      throw new Error(error.message);
    }

    throw new Error("Failed to create account. Please try again.");
  }
};

export const cognitoConfirmSignUp = async (
  email: string,
  confirmationCode: string,
) => {
  try {
    const confirmSignUpInput: ConfirmSignUpInput = {
      username: email,
      confirmationCode,
    };

    const { isSignUpComplete, nextStep } =
      await confirmSignUp(confirmSignUpInput);

    return {
      isSignUpComplete,
      nextStep,
      success: true,
    };
  } catch (error: unknown) {
    console.error("Cognito confirm sign up error:", error);
    const message =
      error instanceof Error ? error.message : "Failed to verify account";
    throw new Error(message);
  }
};

export const cognitoResendSignUpCode = async (email: string) => {
  try {
    await resendSignUpCode({
      username: email,
    });

    return {
      success: true,
    };
  } catch (error: unknown) {
    console.error("Cognito resend code error:", error);
    const message =
      error instanceof Error
        ? error.message
        : "Failed to resend verification code";
    throw new Error(message);
  }
};

export const cognitoSignIn = async (email: string, password: string) => {
  try {
    if (!hasRealCognitoConfig) {
      throw new Error(
        "AWS Cognito configuration not available. Please configure NEXT_PUBLIC_COGNITO_USER_POOL_ID and NEXT_PUBLIC_COGNITO_USER_POOL_CLIENT_ID in your environment variables.",
      );
    }

    const signInInput: SignInInput = {
      username: email,
      password,
    };

    const { isSignedIn, nextStep } = await signIn(signInInput);

    if (nextStep?.signInStep === "CONFIRM_SIGN_UP") {
      throw new Error("EMAIL_NOT_VERIFIED");
    }

    if (nextStep?.signInStep === "CONFIRM_SIGN_IN_WITH_NEW_PASSWORD_REQUIRED") {
      return {
        isSignedIn: false,
        nextStep,
        success: true,
        challengeName: "NEW_PASSWORD_REQUIRED",
      };
    }

    return {
      isSignedIn,
      nextStep,
      success: true,
    };
  } catch (error: unknown) {
    console.error("Cognito sign in error:", error);

    if (error instanceof Error && error.message === "EMAIL_NOT_VERIFIED") {
      throw error;
    }

    const message =
      error instanceof Error ? error.message : "Failed to sign in";
    throw new Error(message);
  }
};

export const cognitoConfirmSignIn = async (challengeResponse: string) => {
  try {
    const confirmSignInInput: ConfirmSignInInput = {
      challengeResponse,
    };

    const { isSignedIn, nextStep } = await confirmSignIn(confirmSignInInput);

    return {
      isSignedIn,
      nextStep,
      success: true,
    };
  } catch (error: unknown) {
    console.error("Cognito confirm sign in error:", error);
    const message =
      error instanceof Error ? error.message : "Failed to verify MFA code";
    throw new Error(message);
  }
};

export const cognitoRespondToNewPasswordRequired = async (
  newPassword: string,
) => {
  try {
    if (!hasRealCognitoConfig) {
      throw new Error(
        "AWS Cognito configuration not available. Please configure NEXT_PUBLIC_COGNITO_USER_POOL_ID and NEXT_PUBLIC_COGNITO_USER_POOL_CLIENT_ID in your environment variables.",
      );
    }

    const { isSignedIn, nextStep } = await confirmSignIn({
      challengeResponse: newPassword,
    });

    return {
      isSignedIn,
      nextStep,
      success: true,
    };
  } catch (error: unknown) {
    console.error("Cognito new password error:", error);
    const message =
      error instanceof Error ? error.message : "Failed to set new password";
    throw new Error(message);
  }
};

export const cognitoSignOut = async () => {
  try {
    if (!hasRealCognitoConfig) {
      throw new Error(
        "AWS Cognito configuration not available. Please configure NEXT_PUBLIC_COGNITO_USER_POOL_ID and NEXT_PUBLIC_COGNITO_USER_POOL_CLIENT_ID in your environment variables.",
      );
    }

    await signOut();
    return { success: true };
  } catch (error: unknown) {
    console.error("Cognito sign out error:", error);
    const message =
      error instanceof Error ? error.message : "Failed to sign out";
    throw new Error(message);
  }
};

/**
 * Extract role from Cognito groups in token
 * SUPER_ADMIN takes precedence over ADMIN
 */
const extractRoleFromGroups = (groups: string[] | undefined): AdminRole => {
  if (!groups || groups.length === 0) {
    return "ADMIN"; // Default role
  }

  // Normalize group names for comparison
  const normalizedGroups = groups.map((g) => g.toUpperCase().replace(/-/g, "_"));

  // SUPER_ADMIN takes precedence
  if (
    normalizedGroups.includes("SUPER_ADMIN") ||
    normalizedGroups.includes("SUPERADMIN")
  ) {
    return "SUPER_ADMIN";
  }

  if (normalizedGroups.includes("ADMIN")) {
    return "ADMIN";
  }

  // Default to ADMIN if no recognized role
  return "ADMIN";
};

export const getCurrentAuthUser = async (): Promise<CognitoUser | null> => {
  try {
    if (!hasRealCognitoConfig) {
      return null;
    }

    const user = await getCurrentUser();
    const session = await fetchAuthSession();

    if (!user || !session.tokens) {
      return null;
    }

    const idToken = session.tokens.idToken;
    const payload = idToken?.payload;

    // Extract groups from cognito:groups claim
    // Groups are included in the ID token when user belongs to Cognito groups
    const cognitoGroups = (payload?.["cognito:groups"] as string[]) || [];
    const role = extractRoleFromGroups(cognitoGroups);

    return {
      userId: user.userId,
      email: (payload?.email as string) || "",
      firstName: (payload?.given_name as string) || "",
      lastName: (payload?.family_name as string) || "",
      emailVerified: (payload?.email_verified as boolean) || false,
      role,
      groups: cognitoGroups,
    };
  } catch (error) {
    console.error("Get current user error:", error);
    return null;
  }
};

export const isAuthenticated = async (): Promise<boolean> => {
  try {
    if (!hasRealCognitoConfig) {
      return false;
    }

    const session = await fetchAuthSession();
    return !!session.tokens?.accessToken;
  } catch (_error) {
    return false;
  }
};

export const getUserTokens = async () => {
  try {
    const session = await fetchAuthSession();
    return {
      accessToken: session.tokens?.accessToken?.toString(),
      idToken: session.tokens?.idToken?.toString(),
    };
  } catch (error) {
    console.error("Get user tokens error:", error);
    return null;
  }
};
