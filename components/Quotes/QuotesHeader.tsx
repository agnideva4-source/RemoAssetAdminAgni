import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { FiFilePlus, FiMessageSquare } from "react-icons/fi";
import { PiFileDashed, PiInvoice, PiSealCheck } from "react-icons/pi";
import { TbFileInvoice } from "react-icons/tb";

export default function QuotesHeader() {
  return (
    <div className="relative overflow-hidden rounded-2xl bg-linear-to-br from-primary/5 via-primary/10 to-primary/5 border border-primary/20 p-8">
      <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full -translate-y-16 translate-x-16" />
      <div className="absolute bottom-0 left-0 w-24 h-24 bg-primary/5 rounded-full translate-y-12 -translate-x-12" />

      <div className="relative flex justify-between items-start">
        <div className="flex items-center gap-3 mb-3">
          <div className="p-3 rounded-xl bg-primary/20 border border-primary/30">
            <TbFileInvoice className="h-6 w-6 text-primary" />
          </div>
          <div>
            <h1 className="text-3xl font-bold bg-linear-to-r from-primary to-primary/70 bg-clip-text text-transparent">
              Quotes Management
            </h1>

            <p className="text-muted-foreground text-lg">
              Manage device buyback requests and provide quotes
            </p>
          </div>
        </div>

        <Link href="/quotes/create-quotes">
          <Button>
            <FiFilePlus />
            Create New Quote
          </Button>
        </Link>
      </div>

      <div className="flex gap-4 font-medium text-[14px] text-[#0A0A0A]">
        <Badge variant={"outline2"}>
          <PiInvoice className="text-lg text-primary-orange" /> 0 Total quotes
        </Badge>
        <Badge variant={"outline2"}>
          <PiFileDashed className="text-lg text-primary-orange" /> 0 Drafts
        </Badge>
        <Badge variant={"outline2"}>
          <FiMessageSquare className="text-lg text-primary-orange" /> 0 Sent
        </Badge>
        <Badge variant={"outline2"}>
          <PiSealCheck className="text-lg text-primary-orange" /> 0 Accepted
        </Badge>
      </div>
    </div>
  );
}
