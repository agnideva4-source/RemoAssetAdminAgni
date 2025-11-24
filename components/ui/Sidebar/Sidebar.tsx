"use client";
import { useState } from "react";
import Logo from "../Logo/Logo";
import Menus from "./Menus";

export default function Sidebar() {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <aside
      className={`${
        isHovered ? "w-[300px]" : "w-[72px]"
      } h-dvh border-r border-primary-border transition-all duration-500 ease-in-out shrink-0 overflow-hidden`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <Logo isExpanded={isHovered} />
      <Menus isExpanded={isHovered} />
    </aside>
  );
}
