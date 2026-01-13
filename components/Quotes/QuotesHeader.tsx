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
          <Button className="h-7 sm:h-8 md:h-9 lg:h-10 px-2 sm:px-3 md:px-4 text-[10px] sm:text-xs md:text-sm gap-1 sm:gap-1.5 md:gap-2">
            <FiFilePlus className="h-3 w-3 sm:h-3.5 sm:w-3.5 md:h-4 md:w-4" />
            <span className="hidden sm:inline">Create Quote</span>
            <span className="sm:hidden">New</span>
          </Button>
        </Link>
      }
      bottomContent={
        <div className="flex gap-1.5 sm:gap-2 md:gap-3 lg:gap-6 flex-wrap">
          <Badge variant={"outline2"} className="flex items-center gap-1 sm:gap-1.5 md:gap-2 px-1.5 sm:px-2 md:px-3 py-0.5 sm:py-1">
            <PiInvoice className="h-3 w-3 sm:h-3.5 sm:w-3.5 md:h-4 md:w-4 text-primary" />
            <span className="text-[9px] sm:text-[10px] md:text-xs lg:text-sm font-medium">0 Total</span>
          </Badge>
          <Badge variant={"outline2"} className="flex items-center gap-1 sm:gap-1.5 md:gap-2 px-1.5 sm:px-2 md:px-3 py-0.5 sm:py-1">
            <PiFileDashed className="h-3 w-3 sm:h-3.5 sm:w-3.5 md:h-4 md:w-4 text-primary" />
            <span className="text-[9px] sm:text-[10px] md:text-xs lg:text-sm font-medium">0 Drafts</span>
          </Badge>
          <Badge variant={"outline2"} className="flex items-center gap-1 sm:gap-1.5 md:gap-2 px-1.5 sm:px-2 md:px-3 py-0.5 sm:py-1">
            <FiMessageSquare className="h-3 w-3 sm:h-3.5 sm:w-3.5 md:h-4 md:w-4 text-primary" />
            <span className="text-[9px] sm:text-[10px] md:text-xs lg:text-sm font-medium">0 Sent</span>
          </Badge>
          <Badge variant={"outline2"} className="flex items-center gap-1 sm:gap-1.5 md:gap-2 px-1.5 sm:px-2 md:px-3 py-0.5 sm:py-1">
            <PiSealCheck className="h-3 w-3 sm:h-3.5 sm:w-3.5 md:h-4 md:w-4 text-primary" />
            <span className="text-[9px] sm:text-[10px] md:text-xs lg:text-sm font-medium">0 Accepted</span>
          </Badge>
        </div>
      }
    />
  );
}
