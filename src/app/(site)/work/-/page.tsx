import { notFound } from "next/navigation";

export const metadata = { title: "Project not found" };

// Resolve the proxy's missing-project destination before the dynamic reader streams.
// This page always interrupts rendering and has no navigation shell of its own.
export const instant = false;

export default function MissingProject() {
  notFound();
}
