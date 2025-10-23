"use client";
import { ReactLenis } from "lenis/react";

export default function SmoothScroll({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ReactLenis
      root
      options={{
        lerp: 0.1,
        smoothWheel: true,
        touchMultiplier: 2,
        orientation: "vertical",
      }}
    >
      {children}
    </ReactLenis>
    
  );
}
