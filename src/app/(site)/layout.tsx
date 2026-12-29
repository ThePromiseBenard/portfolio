import type { Metadata, Viewport } from "next";
import Image from "next/image";
import Link from "next/link";
import Script from "next/script";
import type { ReactNode } from "react";
import face from "@/components/portfolio/art/face.png";
import { Contact } from "@/components/portfolio/sections";
import { Signature } from "@/components/portfolio/signature";
import { profile } from "@/content/profile";
import { pages, siteUrl, siteDescription } from "@/lib/site";
import { fontVariables } from "../fonts";
import "../globals.css";
import { Analytics } from "./analytics";
import { Appearance } from "./appearance";
import { Navigation } from "./navigation";
import styles from "./site.module.css";

export const viewport: Viewport = { themeColor: "#121219" };

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl("/")),
  authors: [{ name: profile.name, url: siteUrl("/about") }],
  title: {
    default: pages["/"].title,
    template: `%s · ${profile.name}`,
  },
  description: siteDescription,
};

// Apply saved colours before first paint, without making public routes depend on cookies.
const restoreAppearance = `try {
  const root = document.documentElement;
  if (localStorage.getItem("pb-portrait") === "light") root.dataset.portrait = "light";
  const tint = localStorage.getItem("pb-tint");
  if (tint) root.dataset.tint = tint;
} catch {}`;

const origin = new URL(siteUrl("/"));
const analyticsToken =
  process.env.NODE_ENV === "production" && origin.protocol === "https:"
    ? process.env.NEXT_PUBLIC_CLOUDFLARE_WEB_ANALYTICS_TOKEN?.trim()
    : undefined;

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      data-portrait="dark"
      data-tint="Iris"
      className={fontVariables}
      suppressHydrationWarning
    >
      <head>
        <Script id="restore-appearance" strategy="beforeInteractive">
          {restoreAppearance}
        </Script>
      </head>
      <body>
        <div className={styles.wrapper}>
          <a href="#main" className={styles.skip}>
            Skip to content
          </a>
          <header id="top" tabIndex={-1} className={styles.bar}>
            <Link
              href="/"
              aria-label={`${profile.alias} · ${profile.name}, home`}
              className={styles.logo}
            >
              <Image src={face} alt="" width={48} height={48} loading="eager" unoptimized />
              <Signature />
            </Link>
            <Navigation />
            <Appearance />
          </header>
          <main id="main" tabIndex={-1}>
            {children}
            <Contact />
          </main>
          <footer className={styles.footer}>
            <div className={styles.footerNav}>
              <Link href="/">{profile.alias}</Link>
              <a href="#top">Back to top</a>
            </div>
            <a href={profile.github}>GitHub</a>
            <a href={profile.linkedin}>LinkedIn</a>
            <a href={profile.youtube}>YouTube</a>
            <a href="/rss.xml" type="application/rss+xml">
              RSS
            </a>
          </footer>
        </div>
        {analyticsToken && <Analytics origin={origin.origin} token={analyticsToken} />}
      </body>
    </html>
  );
}
