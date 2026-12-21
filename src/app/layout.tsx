import React from "react";
import type { Metadata } from "next";
import { Crimson_Pro, Work_Sans } from "next/font/google";

import StyledComponentsRegistry from "./lib/registry";
import { siteMetadata } from "./lib/metadata";
import { MainContainer } from "./_components/styled/LayoutStyles";
import Nav from "./_components/Nav";
import "./globals.css";

const display = Crimson_Pro({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

const body = Work_Sans({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["300", "400", "500"],
});

export const metadata: Metadata = siteMetadata.root;

export const dynamic = "force-dynamic";

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR" className={`${display.variable} ${body.variable}`}>
      <body>
        <StyledComponentsRegistry>
          <Nav />
          <MainContainer>{children}</MainContainer>
        </StyledComponentsRegistry>
      </body>
    </html>
  );
}
