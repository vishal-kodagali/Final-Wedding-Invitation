import type { Viewport } from "next";
import "./globals.css";

const base =
  process.env.NEXT_PUBLIC_SITE_URL ||
  "https://final-wedding-invitation-three.vercel.app";

export const metadata = {
  metadataBase: new URL(base),
  title: "Vishal & Sahana — Wedding Invitation",
  description: "You are invited. Tap to open your wedding invitation.",
  openGraph: {
    title: "And so, our forever begins…",
    description: "A little surprise awaits you. Tap to unfold your invitation.",
    url: base,
    type: "website",
    images: [{ url: "/og-image.jpg", width: 1200, height: 630 }],
  },
  twitter: { card: "summary_large_image", images: ["/og-image.jpg"] },
};

export const viewport: Viewport = { themeColor: "#15191b" };

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
