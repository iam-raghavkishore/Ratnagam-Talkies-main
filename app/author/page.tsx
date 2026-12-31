import type { Metadata } from "next";
import { LinkPreview } from "../../components/link-preview";
import { LinkedText, unmatchedLinks } from "../../components/linked-text";
import { ContactSection, SiteFooter, SiteHeader } from "../../components/portfolio-shell";
import { getCustomContent } from "../../lib/portfolio-data";

export const metadata: Metadata = {
  title: "Team",
  description: "Meet the Ratnagam Talkies team—founder Agam Anand, Operations Head Jatin Baranwal, and Digital Partner Digi Ritual.",
  alternates: { canonical: "/author" },
  openGraph: {
    type: "profile",
    title: "Team | Ratnagam Talkies",
    description: "Meet the Ratnagam Talkies team—founder Agam Anand, Operations Head Jatin Baranwal, and Digital Partner Digi Ritual.",
    images: ["/media/agam/agam-banner.webp"],
  },
  twitter: {
    card: "summary_large_image",
    title: "Team | Ratnagam Talkies",
    description: "Meet the Ratnagam Talkies team—founder Agam Anand, Operations Head Jatin Baranwal, and Digital Partner Digi Ritual.",
    images: ["/media/agam/agam-banner.webp"],
  },
};

function memberSlug(name: string, index: number) {
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  return slug || `team-member-${index + 1}`;
}

export default async function AuthorPage() {
  const { studio } = await getCustomContent();
  const partnerLink = studio.team.flatMap(person => person.links ?? []).find(link => link.url.includes("digiritual.com"));
  const partnerUrl = partnerLink?.url || "https://digiritual.com/";
  const partnerImage = partnerLink?.image || "/media/links/digi-ritual.webp";

  return <>
    <SiteHeader showJournal={studio.showJournal} activePage="author" />
    <main>
      <div className="wrap author-page">
      <p className="eyebrow">Ratnagam Talkies</p>
      <h1>Team</h1>
      <p className="author-intro">{studio.about}</p>
      {studio.team.map((person, index) => {
        const id = memberSlug(person.name, index);
        const image = person.photo || "";
        const isCard = image.endsWith("-card.webp");
        const links = person.links ?? [];
        const bioParagraphs = person.bio.split(/\n{2,}/).map(part => part.trim()).filter(Boolean);
        const primaryBio = bioParagraphs.slice(0, 2).join("\n\n");
        const extendedBio = bioParagraphs.slice(2).join("\n\n");
        const seenExtraUrls = new Set<string>();
        const extraLinks = unmatchedLinks([person.name, person.bio, person.credentials], links).filter(link => {
          if (seenExtraUrls.has(link.url)) return false;
          seenExtraUrls.add(link.url);
          return true;
        });
        return <section className="author-profile" id={id} key={index} aria-labelledby={`${id}-heading`} style={{ alignItems: "start" }}>
          <div className="author-copy">
            <p className="eyebrow">{person.role}</p>
            <h2 id={`${id}-heading`}><LinkedText text={person.name} links={links} /></h2>
            {primaryBio && <p><LinkedText text={primaryBio} links={links} /></p>}
            {extendedBio && <details style={{ marginTop: ".75rem" }}>
              <summary style={{ cursor: "pointer", color: "var(--accent)", fontSize: ".9rem" }}>More productions &amp; highlights</summary>
              <p style={{ color: "var(--muted)", marginTop: ".55rem", whiteSpace: "pre-line" }}><LinkedText text={extendedBio} links={links} /></p>
            </details>}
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
            <img
              className={isCard ? "author-card" : "author-portrait"}
              src={image}
              alt={`${person.name}’s Ratnagam Talkies profile`}
              width={isCard ? 1000 : 600}
              height={isCard ? 575 : 800}
              style={isCard ? undefined : { width: "min(100%, 22rem)", aspectRatio: "3 / 4", objectFit: "contain", background: "#0f0b12" }}
              loading="lazy"
            />
          </div>}
        </section>;
      })}
      <section className="author-profile" id="digital-partner" aria-labelledby="digital-partner-heading" style={{ alignItems: "start" }}>
        <div className="author-copy">
          <p className="eyebrow">Digital Partner</p>
          <h2 id="digital-partner-heading">Digi Ritual</h2>
          <p>Digi Ritual Pvt. Ltd. is the official digital partner of Ratnagam Talkies, supporting studio releases and brand campaigns with digital growth, web platforms, and performance marketing.</p>
          <div className="author-credentials">
            <h3>Partner Capabilities</h3>
            <p>{"Social Media Marketing · Google Ads Services · Website Design Services\nSEO Services · AI Video Generation & Editing"}</p>
          </div>
          <div className="author-actions">
            <a className="button solid" href={partnerUrl} target="_blank" rel="noreferrer">Visit Digi Ritual</a>
            <a className="text-link" href="/services">Explore Studio Services</a>
          </div>
        </div>
        <div className="author-media">
          <img
            className="author-card"
            src={partnerImage}
            alt="Digi Ritual — Digital Partner of Ratnagam Talkies"
            width={1200}
            height={630}
            loading="lazy"
          />
        </div>
      </section>
      </div>
      <ContactSection email={studio.email} instagram={studio.instagram} />
    </main>
    <SiteFooter showJournal={studio.showJournal} email={studio.email} instagram={studio.instagram} />
  </>;
}
