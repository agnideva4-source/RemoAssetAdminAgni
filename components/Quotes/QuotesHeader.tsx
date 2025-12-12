import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import PageHeader from "@/components/ui/PageHeader";
import Link from "next/link";
import { FiFilePlus, FiMessageSquare } from "react-icons/fi";
import { PiFileDashed, PiInvoice, PiSealCheck } from "react-icons/pi";

export default function QuotesHeader() {
  return (
    <PageHeader
      title="Quotes Management"
      description="Manage device buyback requests and provide quotes"
      rightContent={
        <Link href="/quotes/create-quotes">
          <Button>
            <FiFilePlus />
            Create New Quote
          </Button>
        </Link>
      }
      bottomContent={
        <div className="flex gap-6 flex-wrap">
          <Badge variant={"outline2"} className="flex items-center gap-2">
            <PiInvoice className="h-4 w-4 text-primary" />
            <span className="text-sm font-medium">0 Total quotes</span>
          </Badge>
          <Badge variant={"outline2"} className="flex items-center gap-2">
            <PiFileDashed className="h-4 w-4 text-primary" />
            <span className="text-sm font-medium">0 Drafts</span>
          </Badge>
          <Badge variant={"outline2"} className="flex items-center gap-2">
            <FiMessageSquare className="h-4 w-4 text-primary" />
            <span className="text-sm font-medium">0 Sent</span>
          </Badge>
          <Badge variant={"outline2"} className="flex items-center gap-2">
            <PiSealCheck className="h-4 w-4 text-primary" />
            <span className="text-sm font-medium">0 Accepted</span>
          </Badge>
        </div>
      }
    />
  );
}
