import "katex/dist/katex.min.css";
import type { ReactNode } from "react";
import styles from "./studio.module.css";

export default function StudioLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en">
      <body className={styles.studio}>{children}</body>
    </html>
  );
}
