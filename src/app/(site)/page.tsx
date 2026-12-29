import { Suspense } from "react";
import { Portrait } from "@/components/portrait/portrait";
import { SelectedWork, SelectedWriting } from "@/components/portfolio/sections";
import { RecentWriting } from "@/components/writing/recent";
import { StructuredData } from "@/components/portfolio/structured-data";
import { pageMetadata, person } from "@/lib/metadata";
import { siteUrl } from "@/lib/site";
import { profile } from "@/content/profile";

export const metadata = pageMetadata("/");

export default function Home() {
  return (
    <>
      <StructuredData
        data={{ "@type": "WebSite", url: siteUrl("/"), name: profile.name, author: person }}
      />
      <Portrait />
      <SelectedWork />
      <Suspense fallback={<SelectedWriting />}>
        <RecentWriting />
      </Suspense>
    </>
  );
}
