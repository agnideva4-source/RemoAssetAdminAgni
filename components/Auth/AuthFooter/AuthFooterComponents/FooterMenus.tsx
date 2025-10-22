import LogoImage from "@/components/ui/Logo/LogoImage";
import LogoLetter from "@/components/ui/Logo/LogoLetter";
import {
  defaultFooterDescription,
  defaultFooterSections,
} from "@/lib/data/auth";
import type { AuthFooterProps } from "@/lib/interface/auth";
import Link from "next/link";

export default function FooterMenus({
  showLogo = true,
  logoColor = "#FFFFFF",
  description = defaultFooterDescription,
  sections = defaultFooterSections,
}: AuthFooterProps) {
  return (
    <div className="flex justify-between items-center gap-64">
      <div className="w-2/6">
        {showLogo && (
          <div className="flex justify-start items-center gap-2">
            <LogoImage />
            <LogoLetter textColor={logoColor} />
          </div>
        )}

        <p className="text-[16px] leading-[24px] mt-[36px] text-gray-300">
          {description}
        </p>
      </div>

      <div className="flex justify-between items-start w-4/6 gap-16">
        {sections.map((section) => (
          <div key={section.title} className="w-1/4 space-y-3">
            <p className="font-semibold text-[16px] leading-[24px] text-white">
              {section.title}
            </p>

            <ul className="text-gray-graphite text-[13px] leading-[20px] space-y-3">
              {section.links.map((link, linkIndex) => (
                <li key={`${section.title}-${linkIndex}`}>
                  <Link
                    href={link.href || ""}
                    className="hover:text-white transition-colors cursor-pointer text-gray-300"
                    onClick={link.onClick}
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
