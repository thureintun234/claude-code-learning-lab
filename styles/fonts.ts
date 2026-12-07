import { Inter, JetBrains_Mono } from "next/font/google";

export const sans = Inter({ subsets: ["latin"], variable: "--font-sans", display: "swap" });
export const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono", display: "swap" });

/** Class names that define --font-sans and --font-mono. Put them on <html>. */
export const fontClassNames = `${sans.variable} ${mono.variable}`;
