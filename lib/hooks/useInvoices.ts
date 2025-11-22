import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  fetchInvoices,
  fetchInvoiceById,
  updateInvoiceStatus,
  type Invoice,
  type UpdateInvoiceStatusPayload,
} from "@/lib/api/invoices";

// Query keys for consistent caching
export const invoiceKeys = {
  all: ["invoices"] as const,
  lists: () => [...invoiceKeys.all, "list"] as const,
  list: (status?: "paid" | "unpaid" | "pending" | "accepted" | "rejected") =>
    [...invoiceKeys.lists(), status] as const,
  detail: (id: string) => [...invoiceKeys.all, "detail", id] as const,
};

// Hook to fetch all invoices with optional status filter
export function useInvoices(status?: "paid" | "unpaid" | "pending" | "accepted" | "rejected") {
  return useQuery({
    queryKey: invoiceKeys.list(status),
    queryFn: async (): Promise<Invoice[]> => {
      return fetchInvoices(status);
    },
    staleTime: 1 * 60 * 1000, // 1 minute
    retry: (failureCount, error) => {
      // Don't retry on auth errors
      if (error instanceof Error && error.message.includes("401")) {
        return false;
      }
      return failureCount < 2;
    },
  });
}

// Hook to fetch a single invoice by ID
export function useInvoice(invoiceId: string) {
  return useQuery({
    queryKey: invoiceKeys.detail(invoiceId),
    queryFn: async (): Promise<Invoice> => {
      return fetchInvoiceById(invoiceId);
    },
    enabled: !!invoiceId,
    staleTime: 1 * 60 * 1000, // 1 minute
  });
}

// Hook to update invoice status
export function useUpdateInvoiceStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      invoiceId,
      payload,
    }: {
      invoiceId: string;
      payload: UpdateInvoiceStatusPayload;
    }): Promise<Invoice> => {
      return updateInvoiceStatus(invoiceId, payload);
    },
    onSuccess: (data, variables) => {
      // Invalidate and refetch invoices list
      queryClient.invalidateQueries({ queryKey: invoiceKeys.lists() });
      // Update the specific invoice in cache
      queryClient.setQueryData(invoiceKeys.detail(variables.invoiceId), data);
      
      toast.success(`Invoice status updated to ${variables.payload.status}`);
    },
    onError: (error: Error) => {
      toast.error(`Failed to update invoice status: ${error.message}`);
    },
  });
}

