"use client";

import { ThemeProvider as NextThemesProvider } from "next-themes";
import type { ReactNode } from "react";

export function ThemeProvider({ children }: { children: ReactNode }) {
  // Run the bootstrap in the initial HTML. The provider applies the theme itself on client remounts.
  const scriptType = typeof window === "undefined" ? "text/javascript" : "text/plain";

  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme="system"
      storageKey="learncraft-theme"
      scriptProps={{ type: scriptType }}
      disableTransitionOnChange
    >
      {children}
    </NextThemesProvider>
  );
}
