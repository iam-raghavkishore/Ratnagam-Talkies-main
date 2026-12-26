import type { Metadata } from "next";
import { ContactSection, ProjectMedia, SiteFooter, SiteHeader } from "../../components/portfolio-shell";
import { getCustomContent, listPublicEntries } from "../../lib/portfolio-data";
import { formatPublishedDate, type Entry } from "../../lib/portfolio";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Blog",
  description: "Read articles from the Ratnagam Talkies studio on filmmaking, writing, and creative production.",
  alternates: { canonical: "/blog" },
  openGraph: {
    type: "website",
    title: "Studio Blog | Ratnagam Talkies",
    description: "Read articles from the Ratnagam Talkies studio on filmmaking, writing, and creative production.",
    images: ["/media/agam/agam-banner.webp"],
  },
  twitter: {
    card: "summary_large_image",
    title: "Studio Blog | Ratnagam Talkies",
    description: "Read articles from the Ratnagam Talkies studio on filmmaking, writing, and creative production.",
    images: ["/media/agam/agam-banner.webp"],
  },
};

function BlogCard({ post, featured = false }: { post: Pick<Entry, "id" | "title" | "category" | "cover" | "summary" | "credits" | "publishedAt">; featured?: boolean }) {
  const formattedDate = formatPublishedDate(post.publishedAt, "medium");
  return <article className={`project-card blog-card${featured ? " blog-featured" : ""}`}>
    <a className="project-link" href={`/entry/${post.id}`}>
      <ProjectMedia cover={post.cover} eager={featured} />
      <div className="project-caption">
        {post.category && <p className="project-category">{post.category}</p>}
        <h2>{post.title}</h2>
        <p className="project-summary">{post.summary}</p>
        {(post.credits || formattedDate) && <div className="blog-card-meta">
          {post.credits && <span>{post.credits}</span>}
          {formattedDate && <time dateTime={post.publishedAt}>{formattedDate}</time>}
        </div>}
      </div>
    </a>
  </article>;
}

export default async function BlogPage() {
  const [content, entries] = await Promise.all([getCustomContent(), listPublicEntries("blog")]);
  const [latest, ...previous] = entries;

  return <>
    <SiteHeader showJournal={content.studio.showJournal} activePage="blog" />
    <main>
      <section className="page-intro blog-intro">
        <div className="wrap page-intro-inner">
          <p className="eyebrow">Ratnagam Talkies</p>
          <h1>Studio <em>Blog</em></h1>
          <p>Notes on filmmaking, writing, and creative production.</p>
        </div>
      </section>
      <section className="wrap page-content blog-list" aria-label="Blog posts">
        {latest ? (previous.length === 0 ? (
          <article className="blog-single">
            {latest.category && <p className="eyebrow">{latest.category}</p>}
            <h2>{latest.title}</h2>
            <p className="entry-summary">{latest.summary}</p>
            {(latest.credits || formatPublishedDate(latest.publishedAt, "long")) && <div className="blog-card-meta">
              {latest.credits && <span>{latest.credits}</span>}
              {formatPublishedDate(latest.publishedAt, "long") && <time dateTime={latest.publishedAt}>{formatPublishedDate(latest.publishedAt, "long")}</time>}
            </div>}
            {latest.cover && <div className="blog-single-media"><ProjectMedia cover={latest.cover} eager /></div>}
            {latest.body && <div className="entry-body blog-full-body">
              {latest.body.split(/\n\s*\n/).filter(text => text.trim()).map((text, index) => <p key={index}>{text}</p>)}
            </div>}
          </article>
        ) : <>
          <BlogCard post={latest} featured />
          <div className="work-grid">{previous.map(post => <BlogCard key={post.id} post={post} />)}</div>
        </>) : <p className="empty-public">No blog posts have been published yet.</p>}
      </section>
      <ContactSection email={content.studio.email} instagram={content.studio.instagram} />
    </main>
    <SiteFooter showJournal={content.studio.showJournal} email={content.studio.email} instagram={content.studio.instagram} />
  </>;
}
