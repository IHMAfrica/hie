import type { Metadata } from "next"
import { Geist } from "next/font/google"
import "@workspace/ui/globals.css"

const fontSans = Geist({ subsets: ["latin"], variable: "--font-sans" })

export const metadata: Metadata = {
  title: "Smartcare Health Information Exchange",
  description:
    "Smartcare HIE connects healthcare systems across Zambia — enabling real-time data exchange between eLMIS, laboratory systems, and health facilities.",
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${fontSans.variable} font-sans antialiased`}>{children}</body>
    </html>
  )
}
