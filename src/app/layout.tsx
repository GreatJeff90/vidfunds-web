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
    <defs>
      <linearGradient id="vf-grad" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#A855F7"/>
        <stop offset="50%" stop-color="#7C3AED"/>
        <stop offset="100%" stop-color="#4F46E5"/>
      </linearGradient>
    </defs>
    <rect width="64" height="64" rx="16" fill="url(#vf-grad)"/>
    <path d="M26 20.5L44.5 32L26 43.5V20.5Z" fill="#FFFFFF"/>
  </svg>`
)}`;

export const metadata: Metadata = {
  title: "VidFunds — Create Videos. Earn Money.",
  description:
    "Welcome to VidFunds, a global video creator earning platform. Discover video creation opportunities, complete approved assignments, and earn VidFunds Points for your creative work.",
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
      <body
        suppressHydrationWarning
        className="min-h-full flex flex-col bg-[#090214] text-white"
      >
        {children}
      </body>
    </html>
  );
}