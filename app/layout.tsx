import "./globals.css";
import "@fontsource-variable/manrope";
import "@fontsource-variable/space-grotesk";
import "@fontsource-variable/noto-sans-devanagari";
import { Shell } from "../components/Shell";
import type { Metadata } from "next";
export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_APP_URL || "https://anvaya-learning.vercel.app",
  ),
  openGraph: {
    title: "Anvaya · Make reasoning visible",
    description:
      "Same correct answer, two explanations. Which experiment would you choose?",
    images: [
      {
        url: "/preview.png",
        width: 1280,
        height: 640,
        alt: "Anvaya · Two reasons lead to a detector or a concentration meter",
      },
    ],
  },
  twitter: { card: "summary_large_image" },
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
