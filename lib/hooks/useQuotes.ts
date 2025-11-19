import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import type { QuoteFormValues } from "@/components/Quotes/QuotePDFDocument/quoteFormSchema";
import {
  fetchQuotes,
  type Quote,
  type SaveQuoteResponse,
  saveQuote,
} from "@/lib/api/quotes";

// Query keys for consistent caching
export const quoteKeys = {
  all: ["quotes"] as const,
  lists: () => [...quoteKeys.all, "list"] as const,
  list: (params?: Record<string, unknown>) =>
    [...quoteKeys.lists(), params] as const,
  detail: (id: string) => [...quoteKeys.all, "detail", id] as const,
};

// Hook to save a quote
export function useSaveQuote() {
  const queryClient = useQueryClient();

  return useMutation<
    SaveQuoteResponse,
    Error,
    { data: QuoteFormValues; status: "draft" | "saved" }
  >({
    mutationFn: ({ data, status }) => saveQuote(data, status),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: quoteKeys.lists() });

      const statusMessage =
        variables.status === "saved" ? "saved" : "saved as draft";
      toast.success(`Quote ${statusMessage} successfully!`);
    },
    onError: (error) => {
      toast.error("Failed to save quote", {
        description: error.message || "Please try again later",
      });
    },
  });
}

// Hook to fetch quotes list
export function useQuotes(params?: Record<string, unknown>) {
  return useQuery<Quote[], Error>({
    queryKey: quoteKeys.list(params),
    queryFn: fetchQuotes,
    staleTime: 2 * 60 * 1000, // 2 minutes
    retry: (failureCount, error) => {
      // Don't retry on auth errors
      if (error instanceof Error && error.message.includes("401")) {
        return false;
      }
      return failureCount < 2;
    },
  });
}

// Hook to fetch a single quote by ID (for future use)
export function useQuote(quoteId: string) {
  return useQuery({
    queryKey: quoteKeys.detail(quoteId),
    queryFn: async () => {
      // TODO: Implement fetch single quote API call
      // const response = await apiClient.get(`/quotes/${quoteId}`);
      // return response.data;
      throw new Error("Not implemented yet");
    },
    enabled: !!quoteId,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}
