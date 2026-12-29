import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import SiteContentProvider from "@/components/SiteContentProvider";
import AppChrome from "@/components/AppChrome";
import { getPublicMetadata } from "@/lib/publicMetadata";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return getPublicMetadata();
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <SiteContentProvider><AppChrome>{children}</AppChrome></SiteContentProvider>
      </body>
    </html>
  );
}
