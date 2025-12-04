import OrganizationDetail from "@/components/Organizations/OrganizationDetail";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function OrganizationDetailPage({ params }: PageProps) {
  const { id } = await params;

  return <OrganizationDetail userId={id} />;
}
