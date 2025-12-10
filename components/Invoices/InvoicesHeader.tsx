import { TbReceipt } from "react-icons/tb";
import { Badge } from "@/components/ui/badge";
import PageHeader from "@/components/ui/PageHeader";
import { useInvoices } from "@/lib/hooks/useInvoices";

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
      icon={<TbReceipt className="h-6 w-6 text-primary" />}
      bottomContent={
        <div className="flex gap-6 flex-wrap">
          <Badge variant={"outline2"} className="flex items-center gap-2">
            <TbReceipt className="h-4 w-4 text-primary" />
            <span className="text-sm font-medium">{totalCount} Total invoices</span>
          </Badge>
          <Badge variant={"outline2"} className="flex items-center gap-2">
            <TbReceipt className="h-4 w-4 text-primary" />
            <span className="text-sm font-medium">{paidCount} Paid</span>
          </Badge>
          <Badge variant={"outline2"} className="flex items-center gap-2">
            <TbReceipt className="h-4 w-4 text-primary" />
            <span className="text-sm font-medium">{unpaidCount} Unpaid</span>
          </Badge>
          <Badge variant={"outline2"} className="flex items-center gap-2">
            <TbReceipt className="h-4 w-4 text-primary" />
            <span className="text-sm font-medium">{pendingCount} Pending</span>
          </Badge>
        </div>
      }
    />
  );
}

