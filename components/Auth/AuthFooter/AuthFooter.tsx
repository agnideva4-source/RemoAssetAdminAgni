import {
  defaultFooterDescription,
  defaultFooterSections,
} from "@/lib/data/auth";
import type { AuthFooterProps } from "@/lib/interface/auth";
import { cn } from "@/lib/utils";
import FooterMenus from "./AuthFooterComponents/FooterMenus";
import FooterBottom from "./AuthFooterComponents/FooterBottom";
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
        "h-fit w-full bg-primary-dark px-[200px] py-[80px] text-white",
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
