import Link from "next/link";
import { notFound } from "next/navigation";
import { EmptyState, PageHeading } from "@/components/workspace/page-content";
import { sections } from "@/components/workspace/sections";

type SectionPageProps = { params: Promise<{ section: string }> };

export function generateStaticParams() {
  return sections.filter(({ slug }) => slug !== "component-lab").map(({ slug }) => ({ section: slug }));
}

async function getSection(params: SectionPageProps["params"]) {
  const { section } = await params;
  return sections.find(({ slug }) => slug === section) ?? notFound();
}

export async function generateMetadata({ params }: SectionPageProps) {
  const section = await getSection(params);
  return { title: section.title, description: section.description };
}

export default async function SectionPage({ params }: SectionPageProps) {
  const section = await getSection(params);
  return (
    <>
      <PageHeading title={section.title} description={section.description} />
      <section aria-label={section.title}>
        <EmptyState
          icon={<section.icon size={19} aria-hidden="true" />}
          title={section.emptyTitle}
          description={section.emptyDescription}
        >
          {section.slug === "projects" && <Link className="text-link" href="/connect">View connection setup</Link>}
        </EmptyState>
      </section>
    </>
  );
}
