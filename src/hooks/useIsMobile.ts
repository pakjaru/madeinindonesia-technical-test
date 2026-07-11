"use client";
import { useEffect, useState } from "react";

// Matches Tailwind's `lg` breakpoint (1024px). Drives JS-side layout choices
// that can't be expressed in CSS — e.g. props on in-Canvas components.
export function useIsMobile(breakpoint = 1024) {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia(`(max-width: ${breakpoint - 1}px)`);
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, [breakpoint]);

  return isMobile;
}
