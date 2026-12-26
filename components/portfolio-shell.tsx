import { defaultContent } from "../lib/studio-content";
import MobileNav from "./mobile-nav";

const navLinks = [
  { href: "/services", label: "Services", id: "services" },
  { href: "/#work", label: "Work", id: "work" },
  { href: "/author", label: "Author", id: "author" },
  { href: "/blog", label: "Blog", id: "blog" },
] as const;

type Page = (typeof navLinks)[number]["id"];

export function Brand() {
  return <a className="brand" href="/" aria-label="Ratnagam Talkies home">
    <img className="brand-emblem" src="/media/emblem.webp" alt="" width="42" height="39" />
    <img className="brand-wordmark" src="/media/wordmark.webp" alt="Ratnagam Talkies" width="119" height="40" />
  </a>;
}

export function SiteHeader({ showJournal = true, activePage }: { showJournal?: boolean; activePage?: Page } = {}) {
  const navigation = navLinks.filter(link => showJournal || link.id !== "blog");

  return <header className="site-header">
    <div className="wrap header-inner">
      <Brand />
      <nav className="desktop-nav" aria-label="Main navigation">
        {navigation.map(link => <a key={link.href} href={link.href} aria-current={link.id === activePage ? "page" : undefined}>{link.label}</a>)}
      </nav>
      <a className="button outline header-contact" href="/#contact">Let’s Talk</a>
      <MobileNav navigation={navigation} activePage={activePage} />
    </div>
  </header>;
}

export function ContactSection({ email = defaultContent.studio.email, instagram = defaultContent.studio.instagram, id = "contact" }: { email?: string; instagram?: string; id?: string } = {}) {
  return <section className="section contact-section" id={id}>
    <div className="wrap contact-inner">
      <div><p className="eyebrow">Get in Touch</p><h2>Let’s make <em>something.</em></h2></div>
      <div className="contact-details">
        {email && <a className="button solid" href={`mailto:${email}`}>Email the Studio</a>}
        {instagram && <a className="text-link" href={instagram} target="_blank" rel="noreferrer">Find us on Instagram</a>}
      </div>
    </div>
  </section>;
}

export function SiteFooter({ showJournal = true, email = defaultContent.studio.email, instagram = defaultContent.studio.instagram }: { showJournal?: boolean; email?: string; instagram?: string } = {}) {
  const navigation = navLinks.filter(link => showJournal || link.id !== "blog");

  return <footer className="site-footer">
    <div className="wrap footer-inner">
      <Brand />
      <p>© {new Date().getFullYear()} Ratnagam Talkies</p>
      <nav aria-label="Footer links">
        {navigation.map(link => <a key={link.href} href={link.href}>{link.label}</a>)}
        {email && <a href={`mailto:${email}`}>Email</a>}
        {instagram && <a href={instagram} target="_blank" rel="noreferrer">Instagram</a>}
        <a href="/admin">Studio Admin</a>
      </nav>
    </div>
  </footer>;
}

export function ProjectMedia({ cover, eager = false }: { cover: string; eager?: boolean }) {
  if (!cover) return <div className="project-media fallback-media"><img src="/media/emblem.webp" alt="" width="87" height="80" /></div>;
  return <div className="project-media"><img src={cover} alt="" loading={eager ? "eager" : "lazy"} decoding="async" /></div>;
}
