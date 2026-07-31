import type { Metadata } from "next";
import { Assistant, Frank_Ruhl_Libre } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";

const assistant = Assistant({
  subsets: ["latin", "hebrew"],
  variable: "--font-sans",
});

const frankRuhl = Frank_Ruhl_Libre({
  subsets: ["latin", "hebrew"],
  variable: "--font-serif",
});

export const metadata: Metadata = {
  title: "Hebrew Flashcards · Citizen Café",
  description:
    "Study Hebrew vocabulary with flashcards, from Foundation basics to Freedom fluency.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={cn("h-full antialiased font-sans", assistant.variable, frankRuhl.variable)}
    >
      <body className="flex min-h-full flex-col bg-background text-foreground">
        <header className="border-b border-border">
          <div className="mx-auto flex w-full max-w-4xl items-center justify-between px-6 py-4">
            <span className="text-sm font-semibold uppercase tracking-[0.2em]">
              Citizen Café <span className="text-muted-foreground">Tel Aviv</span>
            </span>
            <span className="rounded-md bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground">
              Flashcards
            </span>
          </div>
        </header>
        {children}
        <footer className="mt-auto border-t border-border">
          <div className="mx-auto w-full max-w-4xl px-6 py-6 text-xs text-muted-foreground">
            Hebrew ↔ English flashcards · a Citizen Café technical assignment
          </div>
        </footer>
      </body>
    </html>
  );
}
