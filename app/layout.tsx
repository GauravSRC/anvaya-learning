import "./globals.css";
import "@fontsource-variable/manrope";
import "@fontsource-variable/space-grotesk";
import "@fontsource-variable/noto-sans-devanagari";
import { Shell } from "../components/Shell";
import type { Metadata } from "next";
export const metadata: Metadata = {
  title: "Anvaya · Make reasoning visible",
  description:
    "An English and Hindi chemistry lab for testing the reasoning behind an answer.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <Shell>{children}</Shell>
      </body>
    </html>
  );
}
