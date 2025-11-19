import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import type { QuoteFormValues } from "@/components/Quotes/QuotePDFDocument/quoteFormSchema";
import {
  fetchQuotes,
  fetchQuoteById,
  type Quote,
  type SaveQuoteResponse,
  saveQuote,
  updateQuote,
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

// Hook to update a quote
export function useUpdateQuote() {
  const queryClient = useQueryClient();

  return useMutation<
    SaveQuoteResponse,
    Error,
    { id: string; data: QuoteFormValues; status: "draft" | "saved" }
  >({
    mutationFn: ({ id, data, status }) => updateQuote(id, data, status),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: quoteKeys.lists() });
      queryClient.invalidateQueries({
        queryKey: quoteKeys.detail(variables.id),
      });

      const statusMessage =
        variables.status === "saved" ? "updated" : "updated as draft";
      toast.success(`Quote ${statusMessage} successfully!`);
    },
    onError: (error) => {
      toast.error("Failed to update quote", {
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

// Hook to fetch a single quote by ID
export function useQuote(quoteId: string) {
  return useQuery<Quote, Error>({
    queryKey: quoteKeys.detail(quoteId),
    queryFn: () => fetchQuoteById(quoteId),
    enabled: !!quoteId,
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: (failureCount, error) => {
      // Don't retry on auth errors
      if (error instanceof Error && error.message.includes("401")) {
        return false;
      }
      return failureCount < 2;
    },
  });
}
