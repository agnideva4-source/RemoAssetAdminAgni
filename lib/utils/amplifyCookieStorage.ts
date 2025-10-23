import type { KeyValueStorageInterface } from "aws-amplify/utils";
import Cookies from "js-cookie";

/**
 * Custom cookie-based storage for AWS Amplify Auth tokens
 * This replaces the default localStorage with secure cookie storage
 */
export class CookieStorage implements KeyValueStorageInterface {
  private cookieOptions = {
    expires: 7,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict" as const,
    path: "/",
  };

  async setItem(key: string, value: string): Promise<void> {
    const isAuthToken =
      key.includes("accessToken") ||
      key.includes("idToken") ||
      key.includes("refreshToken") ||
      key.includes("CognitoIdentityServiceProvider");

    const expires = isAuthToken ? 1 : 7;

    Cookies.set(key, value, {
      ...this.cookieOptions,
      expires,
    });
  }

  async getItem(key: string): Promise<string | null> {
    return Cookies.get(key) ?? null;
  }

  async removeItem(key: string): Promise<void> {
    Cookies.remove(key, {
      path: this.cookieOptions.path,
    });
  }

  async clear(): Promise<void> {
    const allCookies = Cookies.get();
    const amplifyKeys = Object.keys(allCookies).filter(
      (key) =>
        key.includes("amplify") ||
        key.includes("cognito") ||
        key.includes("CognitoIdentityServiceProvider") ||
        key.includes("LastAuthUser"),
    );

    for (const key of amplifyKeys) {
      await this.removeItem(key);
    }
  }
}

export const cookieStorage = new CookieStorage();
