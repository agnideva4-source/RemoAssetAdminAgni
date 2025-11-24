import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import QuotePreview from "@/components/Quotes/QuotePreview/QuotePreview";
import { fetchQuoteByIdServer } from "@/lib/api/quotes";

interface QuotePreviewPageProps {
  params: Promise<{ id: string }>;
}

// Force dynamic rendering to ensure cookies are available for authentication
export const dynamic = "force-dynamic";

export default async function QuotePreviewPage({
  params,
}: QuotePreviewPageProps) {
  const { id } = await params;
  const cookieStore = await cookies();

  try {
    const quote = await fetchQuoteByIdServer(id, cookieStore);
    return <QuotePreview quote={quote} />;
  } catch (error: any) {
    console.error("Error fetching quote:", error);
    console.error("Quote ID:", id);
    console.error("Error details:", {
      message: error?.message,
      status: error?.response?.status,
      statusText: error?.response?.statusText,
      data: error?.response?.data,
    });

    // Handle different error status codes appropriately
    const status = error?.response?.status;

    if (status === 404) {
      // Quote not found
      notFound();
    } else if (status === 401 || status === 403) {
      // Authentication/authorization error - show not found to avoid exposing auth issues
      console.error("Authentication error when fetching quote");
      notFound();
    } else {
      // For other errors (network, server errors, etc.), still show not found
      // to maintain consistent UX, but log the error for debugging
      console.error("Unexpected error when fetching quote:", error);
      notFound();
    }
  }
}

