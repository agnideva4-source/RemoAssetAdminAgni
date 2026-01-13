import { Badge } from "@/components/ui/badge";
import PageHeader from "@/components/ui/PageHeader";
import { useInvoices } from "@/lib/hooks/useInvoices";
import { TbReceipt } from "react-icons/tb";

export default function InvoicesHeader() {
  const { data: allInvoices } = useInvoices();
  const { data: paidInvoices } = useInvoices("paid");
  const { data: unpaidInvoices } = useInvoices("unpaid");
  const { data: pendingInvoices } = useInvoices("pending");

  const totalCount = allInvoices?.length || 0;
  const paidCount = paidInvoices?.length || 0;
  const unpaidCount = unpaidInvoices?.length || 0;
  const pendingCount = pendingInvoices?.length || 0;

  return (
    <PageHeader
      title="Invoice Management"
      description="View and manage all invoices, accept invoices to assign devices"
      bottomContent={
        <div className="flex gap-1.5 sm:gap-2 md:gap-3 lg:gap-6 flex-wrap">
          <Badge variant={"outline2"} className="flex items-center gap-1 sm:gap-1.5 md:gap-2 px-1.5 sm:px-2 md:px-3 py-0.5 sm:py-1">
            <TbReceipt className="h-3 w-3 sm:h-3.5 sm:w-3.5 md:h-4 md:w-4 text-primary" />
            <span className="text-[9px] sm:text-[10px] md:text-xs lg:text-sm font-medium">{totalCount} Total</span>
          </Badge>
          <Badge variant={"outline2"} className="flex items-center gap-1 sm:gap-1.5 md:gap-2 px-1.5 sm:px-2 md:px-3 py-0.5 sm:py-1">
            <TbReceipt className="h-3 w-3 sm:h-3.5 sm:w-3.5 md:h-4 md:w-4 text-primary" />
            <span className="text-[9px] sm:text-[10px] md:text-xs lg:text-sm font-medium">{paidCount} Paid</span>
          </Badge>
          <Badge variant={"outline2"} className="flex items-center gap-1 sm:gap-1.5 md:gap-2 px-1.5 sm:px-2 md:px-3 py-0.5 sm:py-1">
            <TbReceipt className="h-3 w-3 sm:h-3.5 sm:w-3.5 md:h-4 md:w-4 text-primary" />
            <span className="text-[9px] sm:text-[10px] md:text-xs lg:text-sm font-medium">{unpaidCount} Unpaid</span>
          </Badge>
          <Badge variant={"outline2"} className="flex items-center gap-1 sm:gap-1.5 md:gap-2 px-1.5 sm:px-2 md:px-3 py-0.5 sm:py-1">
            <TbReceipt className="h-3 w-3 sm:h-3.5 sm:w-3.5 md:h-4 md:w-4 text-primary" />
            <span className="text-[9px] sm:text-[10px] md:text-xs lg:text-sm font-medium">{pendingCount} Pending</span>
          </Badge>
        </div>
      }
    />
  );
}

