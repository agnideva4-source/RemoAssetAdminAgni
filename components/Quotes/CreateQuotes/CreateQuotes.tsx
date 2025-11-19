"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Roboto } from "next/font/google";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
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
    // Type assertion needed due to Zod's .default() making fields optional in input type
    // but required in output type. Runtime behavior is correct.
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
      termsAndConditions:
        "1. All devices must be in good working and cosmetic condition.\n2. Quote is valid for 15 days from the date of issue.\n3. Payment will be processed after successful device verification.",
    },
  });

  // Prevent page reload if form has unsaved changes
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (form.formState.isDirty) {
        e.preventDefault();
        // Modern browsers ignore custom messages and show their own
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
