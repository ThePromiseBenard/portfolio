import type { Metadata } from "next";
import type { ReactNode } from "react";
import { profile } from "@/content/profile";
import { fontVariables } from "../fonts";
import "../globals.css";

export const metadata: Metadata = {
  title: {
    default: `${profile.name} · ${profile.title}`,
    template: `%s · ${profile.name}`,
  },
  description:
    "Promise Benard is a software engineer in Nigeria who builds interfaces and APIs and teaches web development.",
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en" className={fontVariables}>
      <body>{children}</body>
    </html>
  );
}
