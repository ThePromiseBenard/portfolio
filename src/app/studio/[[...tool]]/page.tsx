import { notFound } from "next/navigation";
import { metadata as studioMetadata, NextStudio } from "next-sanity/studio";
import { dataset, projectId } from "@/sanity/project";
import config from "../../../../sanity.config";

export { viewport } from "next-sanity/studio";
export const metadata = { ...studioMetadata, title: "Studio · Promise Benard" };

export default function StudioPage() {
  if (!projectId || !dataset) notFound();
  return <NextStudio config={config} />;
}
