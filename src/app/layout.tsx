import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const vidfundsSvgIcon = `data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none">
    <rect width="64" height="64" rx="16" fill="#2563EB"/>
    <path d="M26 20.5L44.5 32L26 43.5V20.5Z" fill="#FFFFFF"/>
  </svg>`
)}`;

export const metadata: Metadata = {
  title: "VidFunds — Create Videos. Earn Money.",
  description:
    "Welcome to VidFunds, a global video creator earning platform. Discover video creation opportunities, complete approved assignments, and earn VidFunds Coins for your creative work.",
  icons: {
    icon: [
      {
        url: vidfundsSvgIcon,
        type: "image/svg+xml",
      },
    ],
    shortcut: [vidfundsSvgIcon],
    apple: [vidfundsSvgIcon],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-white text-slate-900">
        {children}
      </body>
    </html>
  );
}