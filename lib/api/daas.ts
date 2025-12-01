import apiClient from "./client";

// ============ TYPES ============

export interface OrganizationRentalDevice {
  id: string;
  ownedDevicesId: string;
  name: string;
  brand: string;
  modelName: string;
  category: string;
  monthlyRental: number;
  deposit: number;
  startDate: string;
  status: "active" | "inactive" | "retired" | "lost" | "damaged";
  employeeId?: string;
  employeeName?: string;
  image?: string;
}

export interface OrganizationRentalOverview {
  userId: string;
  companyName: string;
  email?: string;
  activeRentals: number;
  totalMonthlyRental: number;
  totalDeposit: number;
  totalPaid: number;
  devicesRented: OrganizationRentalDevice[];
}

export interface RentalInvoice {
  id: string;
  invoiceNumber: string;
  userId: string;
  deviceName: string;
  deviceCount: number;
  period: {
    start: string;
    end: string;
  };
  amount: number;
  currency: string;
  status: "paid" | "pending" | "overdue" | "cancelled";
  paidAt?: string;
  createdAt: string;
}

export interface ReplacementRequest {
  id: string;
  userId: string;
  ownedDevicesId: string;
  deviceName: string;
  deviceBrand: string;
  reason: string;
  urgency: "low" | "medium" | "high";
  status: "pending" | "approved" | "rejected";
  adminNotes?: string;
  photos?: string[];
  createdAt: string;
  updatedAt: string;
  approvedAt?: string;
  rejectedAt?: string;
}

export interface CancelContractDto {
  userId: string;
  ownedDevicesId: string;
  reason?: string;
  refundDeposit?: boolean;
}

// ============ API FUNCTIONS ============

export const daasAdminApi = {
  /**
   * Get all organizations with active DaaS rentals
   */
  getOrganizationsWithRentals: async () => {
    const response = await apiClient.get<{
      success: boolean;
      data: OrganizationRentalOverview[];
    }>("/daas/admin/organizations");
    return response.data;
  },

  /**
   * Get rental invoices for an organization
   */
  getRentalInvoices: async (userId: string) => {
    const response = await apiClient.get<{
      success: boolean;
      data: RentalInvoice[];
    }>(`/daas/admin/invoices/${userId}`);
    return response.data;
  },

  /**
   * Get replacement requests for an organization
   */
  getReplacementRequests: async (userId: string) => {
    const response = await apiClient.get<{
      success: boolean;
      data: ReplacementRequest[];
    }>(`/daas/admin/replacement-requests/${userId}`);
    return response.data;
  },

  /**
   * Approve a replacement request
   */
  approveReplacementRequest: async (requestId: string, adminNotes?: string) => {
    const response = await apiClient.post<{
      success: boolean;
      message: string;
      data: ReplacementRequest;
    }>(`/daas/admin/replacement-request/${requestId}/approve`, { adminNotes });
    return response.data;
  },

  /**
   * Reject a replacement request
   */
  rejectReplacementRequest: async (requestId: string, adminNotes: string) => {
    const response = await apiClient.post<{
      success: boolean;
      message: string;
      data: ReplacementRequest;
    }>(`/daas/admin/replacement-request/${requestId}/reject`, { adminNotes });
    return response.data;
  },

  /**
   * Cancel a rental contract
   */
  cancelContract: async (dto: CancelContractDto) => {
    const response = await apiClient.post<{
      success: boolean;
      message: string;
    }>("/daas/admin/cancel-contract", dto);
    return response.data;
  },
};

