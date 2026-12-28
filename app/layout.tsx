import type { Metadata } from "next";
import { Archivo, Inter } from "next/font/google";
import "./globals.css";
import Script from "next/script";
import { getData } from "@/lib/data";

const inter = Inter({ subsets: ["latin"] });
// "wdth" gives the condensed style used by the section headings
const archivo = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--font-archivo" });

const { name, seo } = getData();

export const metadata: Metadata = {
  title: name,
  description: seo.description,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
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
      <body className={`${inter.className} ${archivo.variable}`}>{children}</body>
    </html>
  );
}
