import axios from "axios";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:3001";

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor to add auth token
apiClient.interceptors.request.use(
  (config) => {
    // Only add auth token for client-side requests
    if (typeof window !== "undefined") {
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

      // Get user pool ID from LastAuthUser cookie (ensures we use the correct Cognito pool)
      // Admin Pool ID: 6488c4e8-f021-70aa-d417-99f528a83015
      const cookieNames = Object.keys(cookies);
      const lastAuthUserCookie = cookieNames.find((name) =>
        name.includes("LastAuthUser"),
      );
      
      const userPoolId = lastAuthUserCookie
        ? cookies[lastAuthUserCookie]
        : null;

      // For admin endpoints, prefer ID token (contains user claims/groups/roles)
      // For regular endpoints, use access token
      const isAdminEndpoint =
        config.url?.includes("/admin") || config.url?.includes("/logs/admin");
      
      // Verify we're using admin pool (for debugging)
      if (isAdminEndpoint && userPoolId) {
        const expectedAdminPoolId = "6488c4e8-f021-70aa-d417-99f528a83015";
        if (userPoolId !== expectedAdminPoolId) {
          console.warn(
            `⚠️ Token pool ID (${userPoolId}) doesn't match admin pool ID (${expectedAdminPoolId})`
          );
        } else {
          console.log(`✅ Using admin Cognito pool: ${userPoolId}`);
        }
      }

      let token: string | undefined;

      if (isAdminEndpoint) {
        // For admin endpoints, find ID token matching the user pool ID
        if (userPoolId) {
          for (const [name, value] of Object.entries(cookies)) {
            if (
              name.includes("CognitoIdentityServiceProvider") &&
              name.includes(userPoolId) &&
              name.includes("idToken")
            ) {
              token = value;
              break;
            }
          }
        } else {
          // Fallback: find any ID token if user pool ID not found
          for (const [name, value] of Object.entries(cookies)) {
            if (
              name.includes("CognitoIdentityServiceProvider") &&
              name.includes("idToken")
            ) {
              token = value;
              break;
            }
          }
        }

        // Fallback to access token if ID token not found
        if (!token) {
          if (userPoolId) {
            for (const [name, value] of Object.entries(cookies)) {
              if (
                name.includes("CognitoIdentityServiceProvider") &&
                name.includes(userPoolId) &&
                name.includes("accessToken")
              ) {
                token = value;
                break;
              }
            }
          } else {
            for (const [name, value] of Object.entries(cookies)) {
              if (
                name.includes("CognitoIdentityServiceProvider") &&
                name.includes("accessToken")
              ) {
                token = value;
                break;
              }
            }
          }
        }
      } else {
        // For non-admin endpoints, use access token matching the user pool ID
        if (userPoolId) {
          for (const [name, value] of Object.entries(cookies)) {
            if (
              name.includes("CognitoIdentityServiceProvider") &&
              name.includes(userPoolId) &&
              name.includes("accessToken")
            ) {
              token = value;
              break;
            }
          }
        } else {
          // Fallback: find any access token
          for (const [name, value] of Object.entries(cookies)) {
            if (
              name.includes("CognitoIdentityServiceProvider") &&
              name.includes("accessToken")
            ) {
              token = value;
              break;
            }
          }
        }
      }

      if (token) {
        // Decode token to check claims (for debugging admin endpoints)
        if (isAdminEndpoint && typeof window !== "undefined") {
          try {
            const tokenParts = token.split(".");
            if (tokenParts.length === 3) {
              const payload = JSON.parse(atob(tokenParts[1]));
              const tokenUse = payload.token_use;
              const groups = payload["cognito:groups"] || [];
              const role = payload.role || payload["custom:role"];
              const roles = Array.isArray(groups) ? groups : groups ? [groups] : role ? [role] : [];
              
              console.log("🔐 Admin endpoint token info:", {
                tokenUse,
                groups: roles,
                username: payload["cognito:username"] || payload.username,
                userPoolId: payload.iss?.split("/").pop(),
              });
              
              // Warn if token doesn't have admin role
              const hasAdminRole = roles.some((r: string) => 
                r === "admin" || r === "superadmin"
              ) || role === "admin" || role === "superadmin";
              
              if (!hasAdminRole) {
                console.warn(
                  "⚠️ Token does not have admin role. User needs to sign out and sign back in after admin role assignment."
                );
              }
            }
          } catch (_e) {
            // Silently fail token decoding - not critical
          }
        }
        
        config.headers.Authorization = `Bearer ${token}`;
      } else {
        console.warn(
          "No authentication token found for",
          isAdminEndpoint ? "admin" : "regular",
          "endpoint:",
          config.url,
        );
      }
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  },
);

// Response interceptor to handle common errors
apiClient.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    if (error.response?.status === 401) {
      // Handle unauthorized access - could redirect to login or clear auth state
      console.error("Unauthorized access - redirecting to login");
      // For now, just log the error. In a real app, you'd handle this properly
    }
    
    if (error.response?.status === 403) {
      // Handle forbidden access (admin access required)
      const errorData = error.response.data;
      console.error("🚫 Forbidden: Admin access required", errorData);
      
      // Check if it's a role issue
      if (errorData.message?.includes("Admin access required") || errorData.message?.includes("role")) {
        console.error(
          "❌ Your token doesn't have admin role. Please:\n" +
          "1. Sign out completely\n" +
          "2. Sign back in to get a fresh token with admin role\n" +
          "3. Make sure your user has admin/superadmin role in Cognito"
        );
      }
    }

    return Promise.reject(error);
  },
);

export default apiClient;
