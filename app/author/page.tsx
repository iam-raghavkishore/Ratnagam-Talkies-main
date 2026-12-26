import type { Metadata } from "next";
import { LinkPreview } from "../../components/link-preview";
import { LinkedText, unmatchedLinks } from "../../components/linked-text";
import { ContactSection, SiteFooter, SiteHeader } from "../../components/portfolio-shell";
import { getCustomContent } from "../../lib/portfolio-data";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Author & Team",
  description: "Meet Agam Anand, founder of Ratnagam Talkies, and Jatin Baranwal, the studio’s Operations Head.",
  alternates: { canonical: "/author" },
  openGraph: {
    type: "profile",
    title: "Author & Team | Ratnagam Talkies",
    description: "Meet Agam Anand, founder of Ratnagam Talkies, and Jatin Baranwal, the studio’s Operations Head.",
    images: ["/media/agam/agam-banner.webp"],
  },
  twitter: {
    card: "summary_large_image",
    title: "Author & Team | Ratnagam Talkies",
    description: "Meet Agam Anand, founder of Ratnagam Talkies, and Jatin Baranwal, the studio’s Operations Head.",
    images: ["/media/agam/agam-banner.webp"],
  },
};

function memberSlug(name: string, index: number) {
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  return slug || `team-member-${index + 1}`;
}

export default async function AuthorPage() {
  const { studio } = await getCustomContent();

  return <>
    <SiteHeader showJournal={studio.showJournal} activePage="author" />
    <main>
      <div className="wrap author-page">
      <p className="eyebrow">Ratnagam Talkies</p>
      <h1>Author <em>& Team</em></h1>
      <p className="author-intro">{studio.about}</p>
      {studio.team.map((person, index) => {
        const id = memberSlug(person.name, index);
        const image = person.photo || "";
        const isCard = image.endsWith("-card.webp");
        const links = person.links ?? [];
        const extraLinks = unmatchedLinks([person.name, person.bio, person.credentials], links);
        return <section className="author-profile" id={id} key={index} aria-labelledby={`${id}-heading`}>
          <div className="author-copy">
            <p className="eyebrow">{person.role}</p>
            <h2 id={`${id}-heading`}><LinkedText text={person.name} links={links} /></h2>
            {person.bio && <p><LinkedText text={person.bio} links={links} /></p>}
            {person.credentials && <div className="author-credentials"><h3>Professional credentials</h3><p><LinkedText text={person.credentials} links={links} /></p></div>}
            {extraLinks.length > 0 && <div className="author-extra-links">{extraLinks.map((link, linkIndex) => <LinkPreview key={linkIndex} link={link}>{link.text}</LinkPreview>)}</div>}
            <h3 className="author-work-heading">Work</h3>
            <div className="author-actions">
              {person.workLink && <a className="button solid" href={person.workLink} target="_blank" rel="noreferrer">View Work</a>}
              {person.url && <a className="button outline" href={person.url} target="_blank" rel="noreferrer">View Profile</a>}
              <a className="text-link" href="/#work">Browse Studio Work</a>
            </div>
          </div>
          {image && <div className="author-media">
            <img className={isCard ? "author-card" : "author-portrait"} src={image} alt={`${person.name}’s Ratnagam Talkies profile`} width={isCard ? 1000 : 353} height={isCard ? 575 : 572} loading="lazy" />
          </div>}
        </section>;
      })}
      </div>
      <ContactSection email={studio.email} instagram={studio.instagram} />
    </main>
    <SiteFooter showJournal={studio.showJournal} email={studio.email} instagram={studio.instagram} />
  </>;
}
