import CreateQuotes from "@/components/Quotes/CreateQuotes/CreateQuotes";

interface QuoteEditPageProps {
  params: Promise<{ id: string }>;
}

export default async function QuoteEditPage({
  params,
}: QuoteEditPageProps) {
  const { id } = await params;
  return <CreateQuotes quoteId={id} />;
}

