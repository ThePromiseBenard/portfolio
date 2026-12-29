import { caseStudies } from "@/content/career";
import { profile } from "@/content/profile";
import { categoryName } from "@/sanity/categories";
import { getArticle } from "@/sanity/published";
import { shareCard, type Card } from "../card";

const covers: Record<string, Card> = {
  home: { home: true, title: profile.name, label: "Portfolio", motif: "about" },
  work: { title: "Selected work.", label: "Work", motif: "work" },
  writing: { title: "Writing.", label: profile.writingLabel, motif: "writing" },
  about: { title: "I build things. I also explain them.", label: "About", motif: "about" },
  cv: { title: "Curriculum vitae.", label: profile.title, motif: "work" },
};

async function findCard(segments: string[]): Promise<Card | undefined> {
  const [section, slug] = segments;
  if (!section) return;
  if (segments.length === 1 && Object.hasOwn(covers, section)) return covers[section];
  if (segments.length !== 2 || !slug) return;
  if (section === "work") {
    const study = caseStudies.find((item) => item.slug === slug);
    if (study) return { title: study.title, label: study.name, motif: "work" };
  }
  if (section === "writing") {
    const essay = await getArticle(slug);
    if (essay)
      return {
        title: essay.seoTitle,
        label: categoryName(essay.category) ?? "Writing",
        motif: "writing",
      };
  }
}

export async function GET(
  _request: Request,
  { params }: RouteContext<"/share/[...segments]">,
) {
  const { segments } = await params;
  const card = await findCard(segments);
  if (!card)
    return new Response(null, { status: 404, headers: { "Cache-Control": "no-store" } });
  return shareCard(card);
}
