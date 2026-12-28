import type { Metadata } from "next";
import { Archivo, Inter } from "next/font/google";
import "./globals.css";
import Script from "next/script";
import BrokenKey from "@/components/easter-eggs/BrokenKey";
import ConsoleNote from "@/components/easter-eggs/ConsoleNote";
import Terminal from "@/components/easter-eggs/Terminal";
import { getArticles } from "@/lib/articles";
import { getData } from "@/lib/data";

const inter = Inter({ subsets: ["latin"] });
// "wdth" gives the condensed style used by the section headings
const archivo = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--font-archivo" });

const { name, tagline, seo, links, projects, resume } = getData();

export const metadata: Metadata = {
  title: name,
  description: seo.description,
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const articles = await getArticles();
  // Only what the terminal shows, because this is sent to the browser with every page
  const terminalData = {
    name,
    tagline,
    links,
    projects: projects.map(({ name, category, link }) => ({ name, category, link })),
    experience: resume.experience,
    articles: articles.slice(0, 5).map(({ title, link }) => ({ title, link })),
  };

  return (
    <html lang="en">
      <head>
        {/* <!-- Google tag (gtag.js) --> */}
        <Script async src="https://www.googletagmanager.com/gtag/js?id=G-7QZC2CFM7Q"></Script>
        <Script id="google-analytics">
          {`window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());

          gtag('config', 'G-7QZC2CFM7Q');`}
        </Script>
      </head>
      <body className={`${inter.className} ${archivo.variable}`}>
        {children}
        <Terminal data={terminalData} />
        <BrokenKey />
        <ConsoleNote github={links.find(({ label }) => label === "GitHub")?.url} />
      </body>
    </html>
  );
}
