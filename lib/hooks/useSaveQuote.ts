import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import type { QuoteFormValues } from "@/components/Quotes/CreateQuotes/CreateQuotesComponents/quoteFormSchema";
import { type SaveQuoteResponse, saveQuote } from "@/lib/api/quotes";

export function useSaveQuote() {
  return useMutation<SaveQuoteResponse, Error, QuoteFormValues>({
    mutationFn: saveQuote,
    onSuccess: (data) => {
      toast.success("Quote saved successfully!", {
        description: `Quote ID: ${data.data.quoteId}`,
      });
    },
    onError: (error) => {
      toast.error("Failed to save quote", {
        description: error.message || "Please try again later",
      });
    },
  });
}
