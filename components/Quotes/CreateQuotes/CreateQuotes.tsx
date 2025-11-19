"use client";

import { Button } from "@/components/ui/button";
import { zodResolver } from "@hookform/resolvers/zod";
import { Roboto } from "next/font/google";
import Link from "next/link";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { FaArrowLeft } from "react-icons/fa6";
import {
  type QuoteFormValues,
  quoteFormSchema,
} from "../QuotePDFDocument/quoteFormSchema";
import QuoteForm from "./CreateQuotesComponents/QuoteForm";
import QuoteInvoice from "./CreateQuotesComponents/QuoteInvoice";

const roboto = Roboto({
  weight: ["400", "500", "700"],
  subsets: ["latin"],
});

export default function CreateQuotes() {
  const form = useForm<QuoteFormValues>({
    // biome-ignore lint/suspicious/noExplicitAny: Zod resolver type mismatch with .default()
    resolver: zodResolver(quoteFormSchema) as any,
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
      quoteDate: new Date().toISOString().split("T")[0],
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
      termsAndConditions:
        "1. All devices must be in good working and cosmetic condition.\n2. Quote is valid for 15 days from the date of issue.\n3. Payment will be processed after successful device verification.",
      leaseTenure: undefined,
      monthlyRental: undefined,
      oneTimeSetup: undefined,
      securityMDM: undefined,
      totalProposalValue: undefined,
    },
  });

  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (form.formState.isDirty) {
        e.preventDefault();
        return "";
      }
    };

    window.addEventListener("beforeunload", handleBeforeUnload);

    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, [form.formState.isDirty]);

  return (
    <div>
      <div className="flex justify-between items-center">
        <h1 className={`${roboto.className} text-xl font-semibold mb-6`}>
          Create New Quote
        </h1>

        <Link href="/quotes">
          <Button>
            <FaArrowLeft />
            Back to list
          </Button>
        </Link>
      </div>

      <div className="flex justify-between items-start gap-4">
        <QuoteForm form={form} />
        <QuoteInvoice form={form} />
      </div>
    </div>
  );
}
