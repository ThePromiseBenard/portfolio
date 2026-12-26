import { Suspense } from "react";
import { RecentWriting } from "@/components/writing/recent";
import EssayNotFound from "../not-found";

// Keep this query out of the fallback bundled with every successful article.
export default function MissingArticleSuggestions() {
  return (
    <>
      <EssayNotFound />
      <Suspense fallback={null}>
        <RecentWriting />
      </Suspense>
    </>
  );
}
