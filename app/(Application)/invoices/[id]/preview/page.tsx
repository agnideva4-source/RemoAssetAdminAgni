import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import InvoicePreview from "@/components/Invoices/InvoicePreview";
import { fetchInvoiceByIdServer } from "@/lib/api/invoices";

interface InvoicePreviewPageProps {
  params: Promise<{ id: string }>;
}

// ISR: Revalidate every 60 seconds
export const revalidate = 60;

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
  } catch (error) {
    console.error("Error fetching invoice:", error);
    notFound();
  }
}
