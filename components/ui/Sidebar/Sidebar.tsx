"use client";
import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import { Menu } from "lucide-react";
import Logo from "../Logo/Logo";
import LogoImage from "../Logo/LogoImage";
import LogoLetter from "../Logo/LogoLetter";
import Menus from "./Menus";

export default function Sidebar() {
  const [isHovered, setIsHovered] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const pathname = usePathname();

  // Close mobile menu when route changes (menu item clicked)
  // biome-ignore lint/correctness/useExhaustiveDependencies: intentionally closing menu on route change
  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [pathname]);

  // Close mobile menu when clicking outside or pressing escape
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsMobileMenuOpen(false);
    };

    if (isMobileMenuOpen) {
      document.addEventListener("keydown", handleEscape);
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }

    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = "";
    };
  }, [isMobileMenuOpen]);

  return (
    <>
      {/* Mobile Hamburger Button - only visible when menu is closed on mobile/tablet */}
      {!isMobileMenuOpen && (
        <button
          type="button"
          onClick={() => setIsMobileMenuOpen(true)}
          className="lg:hidden fixed top-3 left-3 z-50 p-2 rounded-lg bg-white border border-gray-200 shadow-sm hover:bg-gray-50 transition-colors"
          aria-label="Open menu"
        >
          <Menu className="h-5 w-5 text-gray-700" />
        </button>
      )}

      {/* Mobile Overlay - only visible when menu is open on mobile/tablet */}
      {isMobileMenuOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black/50 z-40 transition-opacity"
          onClick={() => setIsMobileMenuOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Desktop Sidebar - hidden on mobile/tablet, visible on lg+ */}
      <aside
        className={`hidden lg:block ${
          isHovered ? "w-[300px]" : "w-[72px]"
        } h-dvh border-r border-primary-border transition-all duration-500 ease-in-out shrink-0 overflow-hidden bg-white relative`}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <Logo isExpanded={isHovered} />
        <Menus isExpanded={isHovered} />
      </aside>

      {/* Mobile Sidebar - only visible on mobile/tablet when menu is open */}
      <aside
        className={`lg:hidden fixed top-0 left-0 h-dvh w-[280px] sm:w-[300px] bg-white shadow-xl z-40 transform transition-transform duration-300 ease-in-out overflow-hidden ${
          isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Mobile Sidebar Header */}
        <div className="h-[64px] w-full flex items-center border-b border-primary-border px-4 sm:px-6">
          <div className="flex items-center gap-[6.22px] flex-1 min-w-0">
            <LogoImage />
            <LogoLetter textColor="#30282B" />
          </div>
        </div>
        <Menus isExpanded={true} onMenuClick={() => setIsMobileMenuOpen(false)} />
      </aside>
    </>
  );
}
