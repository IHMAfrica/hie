import type { Metadata } from "next";
import { Sora, Fira_Code } from "next/font/google";
import { QueryProvider } from "@/providers/query-provider";
import "@workspace/ui/globals.css";
import "./theme.css";

const sora = Sora({ subsets: ["latin"], variable: "--font-sora", display: "swap" });
const firaCode = Fira_Code({ subsets: ["latin"], variable: "--font-fira-code", display: "swap" });

export const metadata: Metadata = {
  title: "Smartcare HIE | Reports",
  description: "Smartcare HIE Analytics Dashboard",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={`${sora.variable} ${firaCode.variable}`}>
      <body className={sora.className}>
        <QueryProvider>{children}</QueryProvider>
      </body>
    </html>
  );
}
