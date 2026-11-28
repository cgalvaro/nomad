import type { Metadata, Viewport } from "next";
import { Inter, Inter_Tight, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { AppProvider } from "@/lib/store";
import { BASE_PATH } from "@/lib/base-path";
import AppShell from "@/components/AppShell";
import VoiceAgentMount from "@/components/VoiceAgentMount";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const interTight = Inter_Tight({ subsets: ["latin"], variable: "--font-inter-tight", display: "swap" });
const jetbrains = JetBrains_Mono({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-jetbrains", display: "swap" });

export const metadata: Metadata = {
  title: { default: "Nomad — Moving abroad shouldn't be this painful.", template: "%s | Nomad" },
  description: "Nomad is the AI agent that handles the paperwork of moving to another country. Every step in order, with its official source and date. Nothing is submitted without your OK.",
  manifest: `${BASE_PATH}/manifest.webmanifest`,
  applicationName: "Nomad",
  icons: { icon: `${BASE_PATH}/icon.svg` },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f7f7fc" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0b2e" },
  ],
};

/** Applies the stored theme before first paint (no flash). "system" = no attribute. */
const THEME_SCRIPT = `try{var t=localStorage.getItem("nomad-theme");if(t==="light"||t==="dark"){document.documentElement.setAttribute("data-theme",t)}}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={`${inter.variable} ${interTight.variable} ${jetbrains.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="font-sans antialiased">
        <AppProvider>
          <AppShell>{children}</AppShell>
          <VoiceAgentMount />
        </AppProvider>
      </body>
    </html>
  );
}
