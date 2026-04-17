import type { Metadata } from "next";
import { Geist, Geist_Mono, Space_Grotesk } from "next/font/google";
import "./globals.css";
import { MainLayout } from "@/components/layout/MainLayout";
import { TopicProvider } from "@/context/TopicContext";
import { ThemeProvider } from "@/context/ThemeContext";
import { ThemeInitializer } from "@/components/providers/ThemeInitializer";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "ADC Platform - Interactive Circuit Learning",
  description: "Learn Analog and Digital Circuits via interactive visualization.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${spaceGrotesk.variable} h-full antialiased dark font-sans`}
    >
      <head>
        {/* Flash-prevention: apply stored theme before first paint */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('engineviz-theme');if(t==='light')document.documentElement.classList.add('light');}catch(e){}})();`,
          }}
        />
      </head>
      <body className="min-h-full flex flex-col selection:bg-blue-500/30">
        <ThemeInitializer />
        <ThemeProvider>
          <TopicProvider>
            <MainLayout>{children}</MainLayout>
          </TopicProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
