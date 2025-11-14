import Quotes from "@/components/Quotes/Quotes";
import QuotesHeader from "@/components/Quotes/QuotesHeader";
import Image from "next/image";
import { PiInvoice } from "react-icons/pi";

export default function QuotesPage() {
  return (
    <section>
      <QuotesHeader />
      <Quotes />

      <div className="flex flex-col justify-center items-center bg-white border rounded-lg p-6">
        <div className="space-y-2 flex flex-col justify-center items-center">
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

        <Image src={"/Quotes/quote.png"} alt="quote" width={100} height={100} />
      </div>
    </section>
  );
}
