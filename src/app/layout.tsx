import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Toaster } from "sonner";
import { RoleProvider } from "@/components/role-context";
import { BadgeProvider } from "@/components/badge-context";
import "./globals.css";

const inter = Inter({ subsets: ["latin", "cyrillic"] });

export const metadata: Metadata = {
  title: "InsightHub",
  description: "InsightHub — операційна панель для перетворення фідбеку на дії.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="uk">
      <body className={`${inter.className} antialiased`}>
        <RoleProvider>
          <BadgeProvider>
            <div className="pointer-events-none fixed inset-0 z-[-1] overflow-hidden">
              <div className="mesh-gradient" />
            </div>
            {children}
            <Toaster richColors position="bottom-right" />
          </BadgeProvider>
        </RoleProvider>
      </body>
    </html>
  );
}
