import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { NavigationProgressBar } from "../components/NavigationProgressBar";
import { TopBar } from "../components/TopBar";
import { BannerDemo } from "../components/BannerDemo";
import { MotionPage } from "../components/MotionPage";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Sistema Pedagógico (demonstração)",
  description: "Dashboard pedagógico escolar — versão pública de demonstração com dados fictícios",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="pt-BR"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        {/* Anti-flash: aplica o tema salvo antes do primeiro paint (padrão: escuro) */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('theme')==='light'?'light':'dark';document.documentElement.setAttribute('data-theme',t);}catch(e){document.documentElement.setAttribute('data-theme','dark');}})();`,
          }}
        />
      </head>
      <body className="min-h-full flex flex-col">
        <BannerDemo />
        <NavigationProgressBar />
        <TopBar />
        <MotionPage>{children}</MotionPage>
      </body>
    </html>
  );
}
