import type { Metadata } from "next";
import StudioServices from "../../components/studio-services";
import { ContactSection, SiteFooter, SiteHeader } from "../../components/portfolio-shell";
import { getCustomContent, listPublicEntries } from "../../lib/portfolio-data";
import { serviceFormats } from "../../lib/studio-content";

export const metadata: Metadata = {
  title: "Services",
  description: "Explore Ratnagam Talkies’ film, animation, advertising, music video, short-form, post-production, and writing services.",
  alternates: { canonical: "/services" },
  openGraph: {
    type: "website",
    title: "Production Services | Ratnagam Talkies",
    description: "Explore Ratnagam Talkies’ film, animation, advertising, music video, short-form, post-production, and writing services.",
    images: ["/media/production.webp"],
  },
  twitter: {
    card: "summary_large_image",
    title: "Production Services | Ratnagam Talkies",
    description: "Explore Ratnagam Talkies’ film, animation, advertising, music video, short-form, post-production, and writing services.",
    images: ["/media/production.webp"],
  },
};

export default async function ServicesPage() {
  const [content, entries] = await Promise.all([getCustomContent(), listPublicEntries("projects")]);
  const { studio, services } = content;
  const categories = new Set(entries.map(entry => entry.category));
  const projectLinks = Object.fromEntries(services.flatMap(group => group.items.flatMap(item => {
    const category = Object.hasOwn(serviceFormats, item) ? serviceFormats[item] : item;
    return categories.has(category) ? [[item, `/?format=${encodeURIComponent(category)}#work`]] : [];
  })));

  return <>
    <SiteHeader showJournal={studio.showJournal} activePage="services" />
    <main>
      <section className="page-intro services-intro">
        <div className="wrap page-intro-inner">
          <p className="eyebrow">Ratnagam Talkies</p>
          <h1>Production <em>Services</em></h1>
          <p>Live-action filmmaking, animation, and creative production from concept to delivery.</p>
        </div>
      </section>
      <section className="wrap page-content" id="service-catalog" aria-label="Service catalogue">
        {services.length ? <StudioServices services={services} projectLinks={projectLinks} /> :
          <p className="empty-public">Contact the studio for production enquiries.</p>}
      </section>
      <ContactSection email={studio.email} instagram={studio.instagram} />
    </main>
    <SiteFooter showJournal={studio.showJournal} email={studio.email} instagram={studio.instagram} />
  </>;
}
