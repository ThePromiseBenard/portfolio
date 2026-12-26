import { notFound } from "next/navigation";

export const metadata = { title: "Essay not found" };

// A single hyphen can never be an article slug. Resolve missing documents
// before the reader starts streaming so direct visits receive HTTP 404.
export default function MissingArticle() {
  notFound();
}
