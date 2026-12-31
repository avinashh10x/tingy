"use client";

import { Toaster } from "sonner";
import { useTheme } from "./theme";

export function Toasts() {
  const { theme } = useTheme();
  return <Toaster position="top-center" theme={theme} duration={5000} closeButton />;
}
