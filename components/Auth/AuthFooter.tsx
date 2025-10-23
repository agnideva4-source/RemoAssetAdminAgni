import {
  defaultFooterDescription,
  defaultFooterSections,
} from "@/lib/data/auth";
import type { AuthFooterProps } from "@/lib/interface/auth";
import { cn } from "@/lib/utils";
import FooterBottom from "./AuthFooterComponents/FooterBottom";
import FooterMenus from "./AuthFooterComponents/FooterMenus";
import FooterSocials from "./AuthFooterComponents/FooterSocials";

export default function AuthFooter({
  sections = defaultFooterSections,
  showLogo = true,
  logoColor = "#FFFFFF",
  description = defaultFooterDescription,
  className,
}: AuthFooterProps) {
  return (
    <footer
      className={cn(
        "h-fit w-full bg-dark-text-inverse px-[200px] py-[80px] text-white",
        className,
      )}
    >
      <FooterMenus
        sections={sections}
        showLogo={showLogo}
        logoColor={logoColor}
        description={description}
      />

      <FooterSocials />
      <FooterBottom />
    </footer>
  );
}
