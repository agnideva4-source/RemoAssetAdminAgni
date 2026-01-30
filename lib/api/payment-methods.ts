import apiClient from "./client";

export interface PaymentMethod {
  id: string;
  type: "credit_card" | "debit_card";
  isPrimary: boolean;

  cardNumber?: string;
  cardHolderName?: string;
  expiryMonth?: string;
  expiryYear?: string;
  cardBrand?: string;

  upiId?: string;
  mobileNumber?: string;

  stripePaymentMethodId?: string;

  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PaymentMethodsResponse {
  paymentMethods: PaymentMethod[];
  totalCount: number;
}

/**
 * Parse DynamoDB format to plain JavaScript object
 */
function parseDynamoDBItem(item: unknown): unknown {
  if (!item || typeof item !== "object") return item;

  if (Array.isArray(item)) {
    return item.map(parseDynamoDBItem);
  }

  if (item && typeof item === "object" && !Array.isArray(item)) {
    const recordItem = item as Record<string, unknown>;

    const keys = Object.keys(recordItem);
    if (keys.length === 1) {
      const type = keys[0];
      const value = recordItem[type];

      switch (type) {
        case "S":
        case "N":
          return value;
        case "BOOL":
          return value;
        case "NULL":
          return null;
        case "M":
          return parseDynamoDBItem(value);
        case "L":
          return Array.isArray(value) ? value.map(parseDynamoDBItem) : value;
        case "SS":
        case "NS":
        case "BS":
          return value;
        default:
          break;
      }
    }

    const parsed: Record<string, unknown> = {};
    for (const key of keys) {
      parsed[key] = parseDynamoDBItem(recordItem[key]);
    }
    return parsed;
  }

  return item;
}

/**
 * Check if data is in DynamoDB format
 */
function isDynamoDBFormat(item: unknown): boolean {
  if (!item || typeof item !== "object" || Array.isArray(item)) return false;

  const recordItem = item as Record<string, unknown>;
  const keys = Object.keys(recordItem);
  if (keys.length === 0) return false;

  const sampleKey = keys[0];
  const sampleValue = recordItem[sampleKey];

  if (
    !sampleValue ||
    typeof sampleValue !== "object" ||
    Array.isArray(sampleValue)
  ) {
    return false;
  }

  const sampleRecord = sampleValue as Record<string, unknown>;
  return "S" in sampleRecord || "N" in sampleRecord || "BOOL" in sampleRecord;
}

/**
 * Parse DynamoDB formatted array if needed
 */
function parseDynamoDBArray<T>(items: unknown[]): T[] {
  if (items.length === 0) return items as T[];

  const firstItem = items[0];
  if (
    firstItem &&
    typeof firstItem === "object" &&
    isDynamoDBFormat(firstItem)
  ) {
    return items.map((item) => parseDynamoDBItem(item) as T);
  }

  return items as T[];
}

/**
 * Normalize payment method data
 */
function normalizePaymentMethod(pm: unknown): Record<string, unknown> {
  if (!pm || typeof pm !== "object" || Array.isArray(pm)) {
    return pm as Record<string, unknown>;
  }

  const recordPm = pm as Record<string, unknown>;
  return {
    ...recordPm,
    cardNumber: recordPm.cardNumber || recordPm.cardNumberLast4,
    accountNumber: recordPm.accountNumber || recordPm.accountNumberLast4,
    isActive: recordPm.isActive !== undefined ? recordPm.isActive : true,
    createdAt: recordPm.createdAt || new Date().toISOString(),
    updatedAt: recordPm.updatedAt || new Date().toISOString(),
  };
}

/**
 * Get all payment methods for a specific user/organization (Admin endpoint)
 */
export async function getPaymentMethodsByUserId(
  userId: string
): Promise<PaymentMethodsResponse> {
  console.log(`[PaymentMethods] Fetching payment methods for userId: ${userId}`);
  try {
    const response = await apiClient.get(`/billing/payment-methods/${userId}`);
    console.log(`[PaymentMethods] API Response:`, response.data);
    
    let paymentMethods = response.data.paymentMethods || response.data;

    if (Array.isArray(paymentMethods)) {
      paymentMethods = parseDynamoDBArray(paymentMethods);
      paymentMethods = paymentMethods.map(normalizePaymentMethod);
    }

    console.log(`[PaymentMethods] Found ${paymentMethods.length} payment methods`);
    return {
      paymentMethods: paymentMethods as PaymentMethod[],
      totalCount: paymentMethods.length,
    };
  } catch (error: unknown) {
    // Log the full error details
    console.error("[PaymentMethods] Failed to fetch payment methods:", error);
    if (error && typeof error === 'object' && 'response' in error) {
      const axiosError = error as { response?: { status?: number; data?: unknown } };
      console.error("[PaymentMethods] Response status:", axiosError.response?.status);
      console.error("[PaymentMethods] Response data:", axiosError.response?.data);
    }
    // Return empty array instead of throwing to handle gracefully
    return {
      paymentMethods: [],
      totalCount: 0,
    };
  }
}
