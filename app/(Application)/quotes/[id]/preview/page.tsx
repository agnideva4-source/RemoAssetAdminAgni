import { notFound } from "next/navigation";
import QuotePreview from "@/components/Quotes/QuotePreview/QuotePreview";
import { fetchQuoteById } from "@/lib/api/quotes";

interface QuotePreviewPageProps {
  params: Promise<{ id: string }>;
}

// ISR: Revalidate every 60 seconds
export const revalidate = 60;

export async function generateStaticParams() {
  // Optionally pre-generate paths for common quotes
  // For now, we'll use dynamic rendering with ISR
  return [];
}

export default async function QuotePreviewPage({
  params,
}: QuotePreviewPageProps) {
  const { id } = await params;

  try {
    const quote = await fetchQuoteById(id);
    return <QuotePreview quote={quote} />;
  } catch (error) {
    console.error("Error fetching quote:", error);
    notFound();
  }
}

