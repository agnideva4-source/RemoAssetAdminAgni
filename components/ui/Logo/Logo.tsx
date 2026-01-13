import LogoImage from "./LogoImage";
import LogoLetter from "./LogoLetter";

interface LogoProps {
  isExpanded: boolean;
}

export default function Logo({ isExpanded }: LogoProps) {
  return (
    <div
      className={`h-[64px] w-full flex items-center justify-start border-b border-primary-border gap-[6.22px] overflow-hidden ${
        !isExpanded ? "px-5" : "px-6"
      }`}
    >
      <LogoImage />
      {isExpanded && <LogoLetter textColor="#30282B" />}
    </div>
  );
}
