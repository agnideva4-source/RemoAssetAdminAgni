import Link from "next/link";
import { defaultFooterSocials } from "@/lib/data/auth";

export default function FooterSocials() {
  return (
    <div className="mt-8">
      <div className="flex justify-start items-center gap-4">
        {defaultFooterSocials.map((social) => (
          <Link
            href={social.href}
            target="_blank"
            rel="noopener noreferrer"
            key={social.label}
            className="size-12 bg-primary-orange rounded-full flex justify-center items-center"
          >
            <social.icons className="text-[19.5px]" />
          </Link>
        ))}
      </div>
    </div>
  );
}
