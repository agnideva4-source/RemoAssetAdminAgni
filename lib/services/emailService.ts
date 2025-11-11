import { apiClient } from "@/lib/api/client";
import type { DeviceRequestWithUser } from "@/lib/interface/device-requests";
import type { User } from "@/lib/interface/users";

interface DeviceInfo {
  id: string;
  name?: string;
  title?: string;
}

export interface QuoteEmailData {
  userEmail: string;
  userName: string;
  organizationName: string;
  requestId: string;
  deviceDetails: {
    deviceType?: string;
    specifications?: Record<string, unknown>;
    selectedDevices?: Array<{
      deviceId: string;
      deviceName: string;
      quantity: number;
    }>;
    custom?: boolean;
  };
  quotedPrice?: number;
  quoteNotes?: string;
  quoteValidUntil?: string;
  quotedBy?: string;
  quotedAt?: string;
  isRequoted?: boolean; // Indicates if this is a requote for a previously rejected request
  viewQuoteUrl?: string; // URL to view the quote in the UI
}

export interface RejectionEmailData {
  userEmail: string;
  userName: string;
  organizationName: string;
  requestId: string;
  deviceDetails: {
    deviceType?: string;
    specifications?: Record<string, unknown>;
    selectedDevices?: Array<{
      deviceId: string;
      deviceName: string;
      quantity: number;
    }>;
    custom?: boolean;
  };
  rejectionReason: string;
  reviewedBy?: string;
  reviewedAt?: string;
}

/**
 * Helper function to get user email from userId (cognitoUserId)
 * Fetches users list and finds the matching user
 */
export async function getUserEmailFromUserId(
  userId: string,
): Promise<string | null> {
  try {
    if (!userId) {
      console.error("getUserEmailFromUserId: userId is empty or undefined");
      return null;
    }

    const response = await apiClient.get("/users");
    const users = Array.isArray(response.data)
      ? response.data
      : response.data?.data || [];

    if (!users || users.length === 0) {
      console.error("getUserEmailFromUserId: No users found in response");
      return null;
    }

    // Find user by cognitoUserId (userId in DeviceRequestWithUser is cognitoUserId)
    const user = users.find(
      (u: User) => u.cognitoUserId === userId || u.id === userId,
    ) as User | undefined;

    if (!user) {
      console.error(
        `getUserEmailFromUserId: User not found for userId: ${userId}`,
      );
      console.log("Available users:", users.map((u: User) => ({
        id: u.id,
        cognitoUserId: u.cognitoUserId,
        email: u.email,
      })));
      return null;
    }

    if (!user.email) {
      console.error(
        `getUserEmailFromUserId: User found but email is missing for userId: ${userId}`,
      );
      return null;
    }

    console.log(
      `getUserEmailFromUserId: Found email ${user.email} for userId: ${userId}`,
    );
    return user.email;
  } catch (error) {
    console.error("Failed to fetch user email:", error);
    return null;
  }
}

/**
 * Send email notification when a quote is sent/accepted
 */
export async function sendQuoteEmail(
  data: QuoteEmailData,
): Promise<{ success: boolean }> {
  try {
    if (!data.userEmail) {
      console.error("sendQuoteEmail: userEmail is missing", data);
      return { success: false };
    }

    console.log("Sending quote email to:", data.userEmail);
    console.log("Quote email data:", {
      userEmail: data.userEmail,
      userName: data.userName,
      organizationName: data.organizationName,
      requestId: data.requestId,
      quotedPrice: data.quotedPrice,
    });

    const response = await apiClient.post<{ success: boolean }>(
      "/devices/request/send-quote-email",
      {
        userEmail: data.userEmail,
        userName: data.userName,
        organizationName: data.organizationName,
        requestId: data.requestId,
        deviceDetails: JSON.stringify(data.deviceDetails), // Stringify deviceDetails as backend expects a string
        quotedPrice: data.quotedPrice,
        quoteNotes: data.quoteNotes,
        quoteValidUntil: data.quoteValidUntil,
        quotedBy: data.quotedBy,
        quotedAt: data.quotedAt,
        isRequoted: data.isRequoted || false,
        viewQuoteUrl: data.viewQuoteUrl,
      },
    );

    console.log("Quote email response:", response.data);
    return response.data;
  } catch (error) {
    // Log error but don't throw - email sending failure shouldn't break the main flow
    console.error("Failed to send quote email:", error);
    if (error instanceof Error) {
      console.error("Error message:", error.message);
      console.error("Error stack:", error.stack);
    }
    return { success: false };
  }
}

/**
 * Send email notification when a request is rejected
 */
export async function sendRejectionEmail(
  data: RejectionEmailData,
): Promise<{ success: boolean }> {
  try {
    if (!data.userEmail) {
      console.error("sendRejectionEmail: userEmail is missing", data);
      return { success: false };
    }

    console.log("Sending rejection email to:", data.userEmail);
    console.log("Rejection email data:", {
      userEmail: data.userEmail,
      userName: data.userName,
      organizationName: data.organizationName,
      requestId: data.requestId,
      rejectionReason: data.rejectionReason,
    });

    const response = await apiClient.post<{ success: boolean }>(
      "/devices/request/send-rejection-email",
      {
        userEmail: data.userEmail,
        userName: data.userName,
        organizationName: data.organizationName,
        requestId: data.requestId,
        deviceDetails: JSON.stringify(data.deviceDetails), // Stringify deviceDetails as backend expects a string
        rejectionReason: data.rejectionReason,
        reviewedBy: data.reviewedBy,
        reviewedAt: data.reviewedAt,
      },
    );

    console.log("Rejection email response:", response.data);
    return response.data;
  } catch (error) {
    // Log error but don't throw - email sending failure shouldn't break the main flow
    console.error("Failed to send rejection email:", error);
    if (error instanceof Error) {
      console.error("Error message:", error.message);
      console.error("Error stack:", error.stack);
    }
    return { success: false };
  }
}

/**
 * Helper function to extract email data from device request
 */
export async function extractEmailDataFromRequest(
  request: DeviceRequestWithUser,
  userEmail: string,
): Promise<{
  userEmail: string;
  userName: string;
  organizationName: string;
  requestId: string;
  deviceDetails: {
    deviceType?: string;
    specifications?: Record<string, unknown>;
    selectedDevices?: Array<{
      deviceId: string;
      deviceName: string;
      quantity: number;
    }>;
    custom?: boolean;
  };
}> {
  // Fetch device information to get device names
  let devicesData: DeviceInfo[] = [];
  try {
    const devicesResponse = await apiClient.get("/devices");
    devicesData = Array.isArray(devicesResponse.data)
      ? devicesResponse.data
      : devicesResponse.data?.data || [];
  } catch (error) {
    console.error("Failed to fetch devices for email data:", error);
  }

  // Create a map of device ID to device name
  const deviceNamesById = new Map(
    devicesData.map((device: DeviceInfo) => [device.id, device.name || device.title || "Unknown Device"])
  );

  // Update selectedDevices with device names
  const selectedDevicesWithNames = request.selectedDevices?.map(selectedDevice => ({
    deviceId: selectedDevice.deviceId,
    deviceName: deviceNamesById.get(selectedDevice.deviceId) || "Unknown Device",
    quantity: selectedDevice.quantity,
  }));

  return {
    userEmail,
    userName: request.requestedByName || "User",
    organizationName: request.organizationName || "Organization",
    requestId: request.id,
    deviceDetails: {
      deviceType: request.deviceType,
      specifications: request.specifications,
      selectedDevices: selectedDevicesWithNames,
      custom: request.custom,
    },
  };
}

