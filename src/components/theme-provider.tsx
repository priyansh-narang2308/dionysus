"use client";

import { ThemeProvider as NextThemesProvider } from "next-themes";

/** Light by default. Also sets data-color-mode, which the markdown viewer reads. */
export function ThemeProvider({ children }: { children: React.ReactNode }) {
  return (
    <NextThemesProvider
      attribute={["class", "data-color-mode"]}
      defaultTheme="light"
      enableSystem={false}
      disableTransitionOnChange
    >
      {children}
    </NextThemesProvider>
  );
}
