/**
 * Utility functions for handling Cognito JWT tokens
 */

export interface CognitoAccessTokenPayload {
  sub: string;
  iss: string;
  client_id: string;
  origin_jti?: string;
  event_id?: string;
  token_use: "access";
  scope: string;
  auth_time: number;
  exp: number;
  iat: number;
  jti: string;
  username: string;
}

export interface CognitoIdTokenPayload {
  sub: string;
  email_verified: boolean;
  iss: string;
  phone_number_verified: boolean;
  "cognito:username": string;
  given_name: string;
  origin_jti?: string;
  aud: string;
  event_id?: string;
  token_use: "id";
  auth_time: number;
  phone_number?: string;
  exp: number;
  iat: number;
  family_name: string;
  jti: string;
  email: string;
}

export type CognitoTokenPayload =
  | CognitoAccessTokenPayload
  | CognitoIdTokenPayload;

/**
 * Parse and validate a Cognito JWT token
 */
export function parseCognitoToken(token: string): CognitoTokenPayload | null {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) {
      return null;
    }

    const payload = JSON.parse(atob(parts[1])) as CognitoTokenPayload;

    if (!payload.sub || !payload.exp || !payload.iat || !payload.token_use) {
      return null;
    }

    return payload;
  } catch (error) {
    console.error("Error parsing Cognito token:", error);
    return null;
  }
}

/**
 * Check if a Cognito token is valid and not expired
 */
export function isTokenValid(token: string): boolean {
  const payload = parseCognitoToken(token);
  if (!payload) {
    return false;
  }

  const currentTime = Math.floor(Date.now() / 1000);
  return payload.exp > currentTime;
}

/**
 * Extract user information from Cognito tokens
 */
export function extractUserInfo(
  accessToken: string,
  idToken?: string,
): {
  userId: string;
  username: string;
  email?: string;
  firstName?: string;
  lastName?: string;
  phoneNumber?: string;
  emailVerified?: boolean;
  phoneVerified?: boolean;
} | null {
  const accessPayload = parseCognitoToken(
    accessToken,
  ) as CognitoAccessTokenPayload;
  if (!accessPayload || accessPayload.token_use !== "access") {
    return null;
  }

  let email: string | undefined;
  let firstName: string | undefined;
  let lastName: string | undefined;
  let phoneNumber: string | undefined;
  let emailVerified: boolean | undefined;
  let phoneVerified: boolean | undefined;

  if (idToken) {
    const idPayload = parseCognitoToken(idToken) as CognitoIdTokenPayload;
    if (idPayload && idPayload.token_use === "id") {
      email = idPayload.email;
      firstName = idPayload.given_name;
      lastName = idPayload.family_name;
      phoneNumber = idPayload.phone_number;
      emailVerified = idPayload.email_verified;
      phoneVerified = idPayload.phone_number_verified;
    }
  }

  return {
    userId: accessPayload.sub,
    username: accessPayload.username,
    email,
    firstName,
    lastName,
    phoneNumber,
    emailVerified,
    phoneVerified,
  };
}

/**
 * Get the user pool ID from a Cognito cookie name
 */
export function extractUserPoolId(cookieName: string): string | null {
  const match = cookieName.match(/CognitoIdentityServiceProvider\.([^.]+)\./);
  return match ? match[1] : null;
}

/**
 * Get the user ID from a Cognito cookie name
 */
export function extractUserId(cookieName: string): string | null {
  const parts = cookieName.split(".");
  if (parts.length >= 3 && parts[0] === "CognitoIdentityServiceProvider") {
    return parts[2];
  }
  return null;
}

/**
 * Get user information from browser cookies (for client-side use)
 */
export function getUserFromCookies(): {
  userId: string;
  username: string;
  email?: string;
  firstName?: string;
  lastName?: string;
  phoneNumber?: string;
  emailVerified?: boolean;
  phoneVerified?: boolean;
} | null {
  if (typeof document === "undefined") {
    return null;
  }

  const cookies = document.cookie.split(";").reduce(
    (acc, cookie) => {
      const [name, value] = cookie.trim().split("=");
      if (name && value) {
        acc[name] = decodeURIComponent(value);
      }
      return acc;
    },
    {} as Record<string, string>,
  );

  let accessToken: string | undefined;
  let idToken: string | undefined;

  for (const [name, value] of Object.entries(cookies)) {
    if (
      name.includes("CognitoIdentityServiceProvider") &&
      name.includes("accessToken")
    ) {
      accessToken = value;
    }
    if (
      name.includes("CognitoIdentityServiceProvider") &&
      name.includes("idToken")
    ) {
      idToken = value;
    }
  }

  if (!accessToken) {
    return null;
  }

  return extractUserInfo(accessToken, idToken);
}
