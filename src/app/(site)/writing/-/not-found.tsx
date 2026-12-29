import { Suspense } from "react";
import { SelectedWriting } from "@/components/portfolio/sections";
import { RecentWriting } from "@/components/writing/recent";
import EssayNotFound from "../not-found";

// Keep this query out of the fallback bundled with every successful article.
export default function MissingArticleSuggestions() {
  return (
    <>
      <EssayNotFound />
      <Suspense fallback={<SelectedWriting />}>
        <RecentWriting />
      </Suspense>
    </>
  );
}
