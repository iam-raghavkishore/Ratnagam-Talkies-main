import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LinkPreview } from "../../../components/link-preview";
import { ContactSection, ProjectMedia, SiteFooter, SiteHeader } from "../../../components/portfolio-shell";
import { findEntry, getCustomContent, listAllPublicEntries } from "../../../lib/portfolio-data";
import { formatPublishedDate, kinds } from "../../../lib/portfolio";

export const dynamicParams = false;

export function generateStaticParams() {
  return listAllPublicEntries().map(entry => ({ id: entry.id }));
}

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const entry = await findEntry(id);
  if (entry?.status !== "published") return { title: "Entry unavailable", robots: { index: false } };
  const image = entry.cover || "/media/hero.webp";
  return {
    title: entry.title,
    description: entry.summary,
    alternates: { canonical: `/entry/${id}` },
    openGraph: {
      type: entry.kind === "blog" ? "article" : "website",
      title: entry.title,
      description: entry.summary,
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title: entry.title,
      description: entry.summary,
      images: [image],
    },
  };
}

export default async function EntryPage({ params }: Props) {
  const { id } = await params;
  const [entry, content] = await Promise.all([findEntry(id), getCustomContent()]);
  if (!entry || entry.status !== "published") notFound();
  const blog = entry.kind === "blog";

  const formattedDate = blog ? formatPublishedDate(entry.publishedAt, "long") : "";

  return <>
    <SiteHeader showJournal={content.studio.showJournal} activePage={blog ? "blog" : "work"} />
    <main>
      <div className="entry-main wrap">
      <a className="text-link" href={blog ? "/blog" : "/#work"}>{blog ? "Back to Blog" : "Back to Work"}</a>
      <p className="eyebrow">{entry.category || kinds[entry.kind]}</p>
      <h1>{entry.title}</h1>
      <p className="entry-summary">{entry.summary}</p>
      {(entry.year || entry.credits || formattedDate) && <dl className="entry-meta">
        {entry.year && <div><dt>Year</dt><dd>{entry.year}</dd></div>}
        {entry.credits && <div><dt>{blog ? "Author" : "Credits"}</dt><dd>{entry.credits}</dd></div>}
        {formattedDate && <div><dt>Published</dt><dd>{formattedDate}</dd></div>}
      </dl>}
      {entry.cover && <ProjectMedia cover={entry.cover} eager />}
      {entry.body && <div className="entry-body">{entry.body.split(/\n\s*\n/).filter(text => text.trim()).map((text, index) => <p key={index}>{text}</p>)}</div>}
      {entry.link && <LinkPreview linkClassName="button solid" link={{ text: entry.title, url: entry.link, title: entry.title, description: entry.summary, image: entry.cover }}>{blog ? "Open Reference" : "View Project"}</LinkPreview>}
      </div>
      <ContactSection email={content.studio.email} instagram={content.studio.instagram} />
    </main>
    <SiteFooter showJournal={content.studio.showJournal} email={content.studio.email} instagram={content.studio.instagram} />
  </>;
}
