import type { Metadata } from "next";
import localFont from "next/font/local";
import { contentRepository } from "@/content";
import { SITE_NAME } from "@/lib/seo";
import { siteUrl } from "@/lib/site-url";
import { themeInitializationScript } from "@/lib/theme";
import { SiteShell } from "./components/site-shell/SiteShell";
import "./globals.css";

const geistSans = localFont({
  src: "./fonts/GeistVF.woff",
  variable: "--font-geist-sans",
  weight: "100 900",
  display: "swap",
  fallback: ["system-ui", "Arial"],
});
const geistMono = localFont({
  src: "./fonts/GeistMonoVF.woff",
  variable: "--font-geist-mono",
  weight: "100 900",
  display: "swap",
  fallback: ["ui-monospace", "monospace"],
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl("/", { absolute: true })),
  title: `${SITE_NAME} | Software Engineer and Researcher`,
  description: contentRepository.profileFacts[0].headline,
  applicationName: SITE_NAME,
  authors: [{ name: SITE_NAME }],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{ __html: themeInitializationScript }}
          id="theme-initialization"
        />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <SiteShell
          navigation={contentRepository.navigation}
          profile={contentRepository.profileFacts[0]}
          socialLinks={contentRepository.socialLinks}
        >
          {children}
        </SiteShell>
      </body>
    </html>
  );
}
