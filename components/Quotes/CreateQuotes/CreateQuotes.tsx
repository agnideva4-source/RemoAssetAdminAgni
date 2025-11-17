"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Roboto } from "next/font/google";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { FaArrowLeft } from "react-icons/fa6";
import { Button } from "@/components/ui/button";
import QuoteForm from "./CreateQuotesComponents/QuoteForm";
import QuoteInvoice from "./CreateQuotesComponents/QuoteInvoice";
import {
  type QuoteFormValues,
  quoteFormSchema,
} from "../QuotePDFDocument/quoteFormSchema";

const roboto = Roboto({
  weight: ["400", "500", "700"],
  subsets: ["latin"],
});

export default function CreateQuotes() {
  const router = useRouter();

  const form = useForm<QuoteFormValues>({
    resolver: zodResolver(quoteFormSchema),
    mode: "onChange",
    reValidateMode: "onChange",
    defaultValues: {
      clientName: "",
      emailAddress: "",
      address: "",
      cityState: "",
      organizationName: "",
      contactNumber: "",
      country: "",
      quoteDate: new Date().toISOString().split("T")[0], // Default to today's date
      quoteValidity: "",
      tax: undefined,
      lineItems: [
        {
          type: "",
          description: "",
          qty: undefined,
          pricePerUnit: undefined,
        },
      ],
      description: "",
    },
  });

  return (
    <div>
      <div className="flex justify-between items-center">
        <h1 className={`${roboto.className} text-xl font-semibold mb-6`}>
          Create New Quote
        </h1>

        <Button onClick={() => router.back()}>
          <FaArrowLeft />
          Back to list
        </Button>
      </div>

      <div className="flex justify-between items-start gap-4">
        <QuoteForm form={form} />
        <QuoteInvoice form={form} />
      </div>
    </div>
  );
}
