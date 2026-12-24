"use client";

import { Toaster } from "sonner";
import { useTheme } from "next-themes";

/** Stylish Sonner toaster, synced with the app theme (light/dark). */
export function ThemedToaster() {
  const { resolvedTheme } = useTheme();
  return (
    <Toaster
      theme={resolvedTheme === "dark" ? "dark" : "light"}
      position="top-right"
      richColors
      closeButton
      visibleToasts={3}
      toastOptions={{
        duration: 3500,
        className: "shadow-lg",
      }}
    />
  );
}
