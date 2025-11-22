import { TbReceipt } from "react-icons/tb";
import { Badge } from "@/components/ui/badge";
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
    <div className="relative overflow-hidden rounded-2xl bg-linear-to-br from-primary/5 via-primary/10 to-primary/5 border border-primary/20 p-8">
      <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full -translate-y-16 translate-x-16" />
      <div className="absolute bottom-0 left-0 w-24 h-24 bg-primary/5 rounded-full translate-y-12 -translate-x-12" />

      <div className="relative flex justify-between items-start">
        <div className="flex items-center gap-3 mb-3">
          <div className="p-3 rounded-xl bg-primary/20 border border-primary/30">
            <TbReceipt className="h-6 w-6 text-primary" />
          </div>
          <div>
            <h1 className="text-3xl font-bold bg-linear-to-r from-primary to-primary/70 bg-clip-text text-transparent">
              Invoice Management
            </h1>

            <p className="text-muted-foreground text-lg">
              View and manage all invoices, accept invoices to assign devices
            </p>
          </div>
        </div>
      </div>

      <div className="flex gap-4 font-medium text-[14px] text-[#0A0A0A]">
        <Badge variant={"outline2"}>
          <TbReceipt className="text-lg text-primary-orange" /> {totalCount} Total invoices
        </Badge>
        <Badge variant={"outline2"}>
          <TbReceipt className="text-lg text-green-600" /> {paidCount} Paid
        </Badge>
        <Badge variant={"outline2"}>
          <TbReceipt className="text-lg text-red-600" /> {unpaidCount} Unpaid
        </Badge>
        <Badge variant={"outline2"}>
          <TbReceipt className="text-lg text-yellow-600" /> {pendingCount} Pending
        </Badge>
      </div>
    </div>
  );
}

