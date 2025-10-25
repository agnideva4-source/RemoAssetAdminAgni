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

      // Find access token from cookies
      let accessToken: string | undefined;
      for (const [name, value] of Object.entries(cookies)) {
        if (
          name.includes("CognitoIdentityServiceProvider") &&
          name.includes("accessToken")
        ) {
          accessToken = value;
          break;
        }
      }

      if (accessToken) {
        config.headers.Authorization = `Bearer ${accessToken}`;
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

    return Promise.reject(error);
  },
);

export default apiClient;
