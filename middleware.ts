import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { extractUserId, isTokenValid } from "@/lib/utils/cognitoTokens";
import { encryptId } from "@/lib/utils/encryption";

const routeMap: Record<string, string> = {
  "/": "/requested-devices",
};

const publicRoutes = [
  "/signin",
  "/forgot-password",
  "/reset-password",
  "/onboarding",
];

const protectedRoutes = [
  "/requested-devices",
  "/all-employees",
  "/onboard-employee",
  "/owned-devices",
  "/purchase-new-devices",
  "/device-tracking",
  "/reports",
  "/settings",
  "/support",
  "/integration",
  "/mdm",
  "/daas",
];

function getUserIdFromCookies(request: NextRequest): string | null {
  const cookies = request.cookies;
  const cookieNames = cookies.getAll().map((cookie) => cookie.name);

  const lastAuthUserCookie = cookieNames.find((name) =>
    name.includes("LastAuthUser"),
  );

  if (!lastAuthUserCookie) {
    return null;
  }

  const userPoolId = cookies.get(lastAuthUserCookie)?.value;
  if (!userPoolId || userPoolId.trim() === "") {
    return null;
  }

  const accessTokenCookie = cookieNames.find(
    (name) =>
      name.includes("CognitoIdentityServiceProvider") &&
      name.includes(userPoolId) &&
      name.includes("accessToken"),
  );

  if (!accessTokenCookie) {
    return null;
  }

  const userId = extractUserId(accessTokenCookie);
  return userId;
}

function isAuthenticated(request: NextRequest): boolean {
  const cookies = request.cookies;
  const cookieNames = cookies.getAll().map((cookie) => cookie.name);

  const cognitoPatterns = ["CognitoIdentityServiceProvider", "LastAuthUser"];

  for (const cookieName of cookieNames) {
    if (cognitoPatterns.some((pattern) => cookieName.includes(pattern))) {
      const cookieValue = cookies.get(cookieName)?.value;

      if (cookieValue) {
        if (cookieName.includes("accessToken")) {
          return isTokenValid(cookieValue);
        }

        if (
          cookieName.includes("idToken") ||
          cookieName.includes("refreshToken")
        ) {
          return isTokenValid(cookieValue);
        }

        if (cookieName.includes("LastAuthUser") && cookieValue.trim() !== "") {
          const userPoolId = cookieValue;
          const accessTokenKey = cookieNames.find(
            (name) =>
              name.includes("CognitoIdentityServiceProvider") &&
              name.includes(userPoolId) &&
              name.includes("accessToken"),
          );

          if (accessTokenKey) {
            const accessToken = cookies.get(accessTokenKey)?.value;
            if (accessToken && accessToken.trim() !== "") {
              return isTokenValid(accessToken);
            }
          }
        }
      }
    }
  }

  return false;
}

function isProtectedRoute(pathname: string): boolean {
  return protectedRoutes.some((route) => pathname.startsWith(route));
}

function isPublicRoute(pathname: string): boolean {
  return publicRoutes.some((route) => pathname.startsWith(route));
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname === "/onboarding") {
    const rawUserId = getUserIdFromCookies(request);

    if (rawUserId) {
      const encryptedUserId = encryptId(rawUserId);
      const redirectUrl = new URL(
        `/onboarding/${encryptedUserId}`,
        request.url,
      );
      return NextResponse.redirect(redirectUrl);
    } else {
      const url = new URL(request.url);
      const returnUrl = url.searchParams.get("returnUrl") || pathname;
      const signinUrl = new URL("/signin", request.url);
      signinUrl.searchParams.set("returnUrl", returnUrl);
      return NextResponse.redirect(signinUrl);
    }
  }

  if (routeMap[pathname]) {
    const redirectUrl = new URL(routeMap[pathname], request.url);
    return NextResponse.redirect(redirectUrl);
  }

  if (isPublicRoute(pathname)) {
    return NextResponse.next();
  }

  if (isProtectedRoute(pathname)) {
    const authenticated = isAuthenticated(request);

    if (!authenticated) {
      const signinUrl = new URL("/signin", request.url);
      signinUrl.searchParams.set("returnUrl", pathname);
      return NextResponse.redirect(signinUrl);
    }
  }

  if (isPublicRoute(pathname) && isAuthenticated(request)) {
    if (pathname === "/signin") {
      const url = new URL(request.url);
      const returnUrl = url.searchParams.get("returnUrl");
      const redirectTo = returnUrl
        ? decodeURIComponent(returnUrl)
        : "/requested-devices";
      return NextResponse.redirect(new URL(redirectTo, request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|.*\\.png|.*\\.jpg|.*\\.jpeg|.*\\.gif|.*\\.svg).*)",
  ],
};
