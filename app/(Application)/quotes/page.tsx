"use client";
import Image from "next/image";
import Link from "next/link";
import { FiFilePlus } from "react-icons/fi";
import { PiInvoice } from "react-icons/pi";
import { useQuotes } from "@/lib/hooks/useQuotes";
import Quotes from "@/components/Quotes/Quotes";
import QuotesHeader from "@/components/Quotes/QuotesHeader";
import { Button } from "@/components/ui/button";

export default function QuotesPage() {
  const { data: quotes, isLoading } = useQuotes();
  const hasQuotes = quotes && quotes.length > 0;

  return (
    <section>
      <QuotesHeader />
      <Quotes />

      {/* Empty State - Only show when no quotes and not loading */}
      {!isLoading && !hasQuotes && (
        <div className="flex flex-col justify-center items-center bg-white border rounded-lg p-6 mt-6">
          <div className="space-y-1 flex flex-col justify-center items-center">
            <div className="bg-primary-orange/30 rounded-full p-4">
              <PiInvoice className="h-6 w-6 text-primary" />
            </div>

            <h1 className="text-[18px] leading-[28px]">
              No quotes generated yet
            </h1>
            <p className="text-muted-foreground text-[14px] leading-[20px]">
              Start by creating a new quote for your clients. You can manage,
              send, and track all your quotes from here.
            </p>
          </div>

          <Image
            src={"/Quote/quote.png"}
            alt="quote"
            width={512}
            height={512}
            className="w-[200px] h-[200px] object-contain mt-8"
          />

          <Link href="/quotes/create-quotes">
            <Button className="mt-8">
              <FiFilePlus />
              Create New Quote
            </Button>
          </Link>
        </div>
      )}
    </section>
  );
}
