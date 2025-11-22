"use client";
import Image from "next/image";
import { TbReceipt } from "react-icons/tb";
import Invoices from "@/components/Invoices/Invoices";
import InvoicesHeader from "@/components/Invoices/InvoicesHeader";
import { useInvoices } from "@/lib/hooks/useInvoices";

export default function InvoicesPage() {
  const { data: invoices, isLoading } = useInvoices();
  const hasInvoices = invoices && invoices.length > 0;

  return (
    <section>
      <InvoicesHeader />
      <Invoices />

      {!isLoading && !hasInvoices && (
        <div className="flex flex-col justify-center items-center bg-white border rounded-lg p-6 mt-6">
          <div className="space-y-1 flex flex-col justify-center items-center">
            <div className="bg-primary-orange/30 rounded-full p-4">
              <TbReceipt className="h-6 w-6 text-primary" />
            </div>

            <h1 className="text-[18px] leading-[28px]">
              No invoices found yet
            </h1>
            <p className="text-muted-foreground text-[14px] leading-[20px]">
              Invoices will appear here once customers complete their checkout process.
            </p>
          </div>
        </div>
      )}
    </section>
  );
}

