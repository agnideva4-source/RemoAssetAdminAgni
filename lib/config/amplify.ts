import { Amplify } from "aws-amplify";
import { cognitoUserPoolsTokenProvider } from "aws-amplify/auth/cognito";
import { cookieStorage } from "@/lib/utils/amplifyCookieStorage";

// Cognito User Pool Configuration - Your actual Cognito values
const userPoolId =
  process.env.NEXT_PUBLIC_COGNITO_USER_POOL_ID || "us-east-1_2Q6sf693Y";
const userPoolClientId =
  process.env.NEXT_PUBLIC_COGNITO_USER_POOL_CLIENT_ID ||
  "18d26gogpndqfuakri36q56d5b";
const region = process.env.NEXT_PUBLIC_AWS_REGION || "us-east-1";

// Check if we have valid Cognito configuration
const hasValidCognitoConfig =
  userPoolId &&
  userPoolClientId &&
  userPoolClientId !== "your-app-client-id-here";

const amplifyConfig = {
  Auth: {
    Cognito: {
      userPoolId: hasValidCognitoConfig ? userPoolId : "",
      userPoolClientId: hasValidCognitoConfig ? userPoolClientId || "" : "",
      region,
    },
  },
};

// Only configure Amplify if we have valid Cognito credentials and are on the client side
if (typeof window !== "undefined") {
  try {
    if (hasValidCognitoConfig) {
      Amplify.configure(amplifyConfig);
      cognitoUserPoolsTokenProvider.setKeyValueStorage(cookieStorage);
      console.log("🔧 Using real AWS Cognito configuration:");
      console.log("   - User Pool:", userPoolId);
      console.log("   - Client ID:", userPoolClientId);
      console.log("   - Region:", region);
      console.log(
        "✅ Admin portal is ready for authentication with AWS Cognito!",
      );
    } else {
      console.log(
        "⚠️  AWS Cognito not configured. Please set up your environment variables:",
      );
      console.log("   - NEXT_PUBLIC_COGNITO_USER_POOL_ID");
      console.log("   - NEXT_PUBLIC_COGNITO_USER_POOL_CLIENT_ID");
      console.log("   - NEXT_PUBLIC_AWS_REGION");
      console.log("   See README.md for setup instructions.");
    }
  } catch (error) {
    console.error("Error configuring Amplify:", error);
    console.log(
      "⚠️  AWS Cognito configuration failed. Please check your environment variables.",
    );
  }
}

export default amplifyConfig;
