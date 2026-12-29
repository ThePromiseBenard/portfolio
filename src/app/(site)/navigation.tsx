"use client";

import { Dialog } from "@base-ui/react/dialog";
import Link from "next/link";
import { useSelectedLayoutSegment } from "next/navigation";
import { Suspense, useState } from "react";
import styles from "./site.module.css";

const pages = [
  ["about", "About"],
  ["work", "Work"],
  ["writing", "Writing"],
  ["cv", "CV"],
] as const;

function Links({ segment, close }: { segment?: string | null; close?: () => void }) {
  return (
    <nav className={styles.links} aria-label="Main">
      {pages.map(([path, name]) => (
        <Link
          key={path}
          href={`/${path}`}
          onClick={close}
          aria-current={segment === path ? "location" : undefined}
        >
          {name}
        </Link>
      ))}
      <a href="#contact" onClick={close}>
        Contact
      </a>
    </nav>
  );
}

function ActiveLinks() {
  const segment = useSelectedLayoutSegment();
  const [open, setOpen] = useState(false);
  return (
    <>
      <Links segment={segment} />
      <Dialog.Root open={open} onOpenChange={setOpen}>
        <Dialog.Trigger className={styles.menu} aria-label="Menu">
          <span />
        </Dialog.Trigger>
        <Dialog.Portal>
          <Dialog.Backdrop className={styles.backdrop} />
          <Dialog.Popup className={styles.mobile} aria-label="Menu">
            <Dialog.Close className={styles.close} aria-label="Close menu">
              <span />
            </Dialog.Close>
            <Links segment={segment} close={() => setOpen(false)} />
          </Dialog.Popup>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  );
}

export function Navigation() {
  return (
    <Suspense fallback={<Links />}>
      <ActiveLinks />
    </Suspense>
  );
}
