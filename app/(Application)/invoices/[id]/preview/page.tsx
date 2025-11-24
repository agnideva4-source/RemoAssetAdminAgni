import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import InvoicePreview from "@/components/Invoices/InvoicePreview";
import { fetchInvoiceByIdServer } from "@/lib/api/invoices";

interface InvoicePreviewPageProps {
  params: Promise<{ id: string }>;
}

// Force dynamic rendering to ensure cookies are available for authentication
export const dynamic = "force-dynamic";

export async function generateStaticParams() {
  // Optionally pre-generate paths for common invoices
  // For now, we'll use dynamic rendering with ISR
  return [];
}

export default async function InvoicePreviewPage({
  params,
}: InvoicePreviewPageProps) {
  const { id } = await params;
  const cookieStore = await cookies();

  try {
    const invoice = await fetchInvoiceByIdServer(id, cookieStore);
    return <InvoicePreview invoice={invoice} />;
  } catch (error: any) {
    console.error("Error fetching invoice:", error);
    console.error("Invoice ID:", id);
    console.error("Error details:", {
      message: error?.message,
      status: error?.response?.status,
      statusText: error?.response?.statusText,
      data: error?.response?.data,
    });
    
    // Handle different error status codes appropriately
    const status = error?.response?.status;
    
    if (status === 404) {
      // Invoice not found
      notFound();
    } else if (status === 401 || status === 403) {
      // Authentication/authorization error - show not found to avoid exposing auth issues
      // In production, you might want to redirect to signin instead
      console.error("Authentication error when fetching invoice");
      notFound();
    } else {
      // For other errors (network, server errors, etc.), still show not found
      // to maintain consistent UX, but log the error for debugging
      console.error("Unexpected error when fetching invoice:", error);
      notFound();
    }
  }
}
