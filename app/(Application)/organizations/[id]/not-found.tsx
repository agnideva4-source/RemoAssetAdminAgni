import { Building2 } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function OrganizationNotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
      <div className="w-20 h-20 rounded-full bg-gray-100 flex items-center justify-center mb-6">
        <Building2 className="h-10 w-10 text-gray-400" />
      </div>
      <h1 className="text-2xl font-bold text-gray-900 mb-2">
        Organization Not Found
      </h1>
      <p className="text-muted-foreground mb-6 max-w-md">
        The organization you&apos;re looking for doesn&apos;t exist or may have
        been removed.
      </p>
      <Link href="/organizations">
        <Button>Back to Organizations</Button>
      </Link>
    </div>
  );
}



