import "./globals.css";
import { Inter, Poppins } from "next/font/google";
import SiteNavbar from "@/components/SiteNavbar";
import SiteFooter from "@/components/SiteFooter";
import ToastProvider from "@/components/ToastProvider";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const poppins = Poppins({ subsets: ["latin"], weight: ["500", "600", "700"], variable: "--font-poppins", display: "swap" });

export const metadata = {
  title: "Aumaan International — Carbon Steel Strips",
  description: "High Quality Steel Strips & Industrial Materials",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${poppins.variable}`}>
      <body className="min-h-screen bg-slate-50 font-sans text-slate-900">
        <ToastProvider>
          <SiteNavbar />
          {children}
          <SiteFooter />
        </ToastProvider>
      </body>
    </html>
  );
}
