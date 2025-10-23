import Link from "next/link";
import { defaultFooterBottom } from "@/lib/data/auth";

export default function FooterBottom() {
  return (
    <div className="mt-14 h-15 py-7.5 px-2.5 border-t border-gray-arsenic flex justify-between items-center text-white text-[13px] leading-[20px]">
      <p>&copy; 2024 RemoAsset. All rights reserved.</p>

      <div>
        <ul className="flex justify-between items-center gap-4">
          {defaultFooterBottom.map((item) => (
            <li key={item.label}>
              <Link href={item.href}>{item.label}</Link>
            </li>
          ))}
        </ul>
      </div>

      <div>
        <ul className="flex justify-between items-center gap-4">
          <li>
            <Link href="/soc-2-type-ii">SOC 2 Type II</Link>
          </li>
          <li>
            <Link href="/iso-27001">ISO 27001</Link>
          </li>
        </ul>
      </div>
    </div>
  );
}
