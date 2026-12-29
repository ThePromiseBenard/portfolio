import "katex/dist/katex.min.css";
import type { ReactNode } from "react";
import { fontVariables } from "../fonts";
import "../portrait.css";
import "../../components/skeleton.css";
import styles from "./studio.module.css";

export default function StudioLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en" className={fontVariables}>
      <body className={styles.studio}>{children}</body>
    </html>
  );
}
