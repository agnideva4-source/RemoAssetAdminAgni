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
import { useQuote } from "@/lib/hooks/useQuotes";
import type { Quote } from "@/lib/api/quotes";

const roboto = Roboto({
  weight: ["400", "500", "700"],
  subsets: ["latin"],
});

// Helper function to convert Quote to QuoteFormValues
const quoteToFormValues = (quote: Quote): QuoteFormValues => {
  return {
    clientName: quote.clientName,
    emailAddress: quote.emailAddress,
    address: quote.address,
    cityState: quote.cityState,
    organizationName: quote.organizationName,
    contactNumber: quote.contactNumber,
    country: quote.country,
    quoteDate: quote.quoteDate
      ? new Date(quote.quoteDate).toISOString().split("T")[0]
      : new Date().toISOString().split("T")[0],
    quoteValidity: quote.quoteValidity
      ? new Date(quote.quoteValidity).toISOString().split("T")[0]
      : "",
    tax: quote.tax ?? undefined,
    lineItems:
      quote.lineItems && quote.lineItems.length > 0
        ? quote.lineItems.map((item) => ({
            type: item.type || "",
            description: item.description || "",
            country: item.country || "",
            qty: item.qty ?? undefined,
            pricePerUnit: item.pricePerUnit ?? undefined,
          }))
        : [
            {
              type: "",
              description: "",
              country: "",
              qty: undefined,
              pricePerUnit: undefined,
            },
          ],
    description: quote.description || "",
    termsAndConditions:
      quote.termsAndConditions ||
      "1. All devices must be in good working and cosmetic condition.\n2. Quote is valid for 15 days from the date of issue.\n3. Payment will be processed after successful device verification.",
    leaseTenure: quote.leaseTenure || undefined,
    monthlyRental: quote.monthlyRental ?? undefined,
    oneTimeSetup: quote.oneTimeSetup ?? undefined,
    securityMDM: quote.securityMDM ?? undefined,
    totalProposalValue: quote.totalProposalValue ?? undefined,
  };
};

interface CreateQuotesProps {
  quoteId?: string;
}

export default function CreateQuotes({ quoteId }: CreateQuotesProps = {}) {
  const isEditMode = !!quoteId;
  const { data: quote, isLoading } = useQuote(quoteId || "");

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
          country: "",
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

  // Load quote data when editing
  useEffect(() => {
    if (isEditMode && quote) {
      const formValues = quoteToFormValues(quote);
      form.reset(formValues);
    }
  }, [quote, isEditMode, form]);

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

  if (isEditMode && isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-muted-foreground">Loading quote...</div>
      </div>
    );
  }

  if (isEditMode && !quote) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-destructive">Quote not found</div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center">
        <h1 className={`${roboto.className} text-xl font-semibold mb-6`}>
          {isEditMode ? "Edit Quote" : "Create New Quote"}
        </h1>

        <Link href={isEditMode ? `/quotes/${quoteId}/preview` : "/quotes"}>
          <Button>
            <FaArrowLeft />
            {isEditMode ? "Back to preview" : "Back to list"}
          </Button>
        </Link>
      </div>

      <div className="flex justify-between items-start gap-4">
        <QuoteForm form={form} />
        <QuoteInvoice
          form={form}
          quoteId={quoteId}
          quoteIdDisplay={quote?.quoteId?.replace(/^#/, "") || quote?.id}
        />
      </div>
    </div>
  );
}
