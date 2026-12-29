import { notFound } from "next/navigation";
import { metadata as studioMetadata, NextStudio } from "next-sanity/studio";
import { profile } from "@/content/profile";
import { siteUrl } from "@/lib/site";
import { SiteHost } from "@/sanity/preview-view";
import { dataset, projectId } from "@/sanity/project";
import config from "../../../../sanity.config";

export { viewport } from "next-sanity/studio";
export const metadata = { ...studioMetadata, title: `Studio · ${profile.name}` };

export default function StudioPage() {
  if (!projectId || !dataset) notFound();
  return (
    <SiteHost value={new URL(siteUrl("/")).host}>
      <NextStudio config={config} />
    </SiteHost>
  );
}
