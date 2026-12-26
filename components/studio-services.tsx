import { LinkPreview } from "./link-preview";
import { serviceCatalogueUrl, serviceImage } from "../lib/service-catalogue";
import type { Services } from "../lib/studio-content";

export default function StudioServices({ services, projectLinks, selected }: { services: Services; projectLinks: Record<string, string>; selected: string }) {
  const categories = [...new Set(services.map(service => service.title))];
  const visible = selected ? services.filter(service => service.title === selected) : services;

  return <>
    <nav className="work-filters service-filters" aria-label="Service category">
      <a href={serviceCatalogueUrl()} aria-current={selected ? undefined : "page"}>All Services</a>
      {categories.map(title => <a key={title} href={serviceCatalogueUrl(title)} aria-current={selected === title ? "page" : undefined}>{title}</a>)}
    </nav>
    <div className="service-cards">
      {visible.map((group, index) => {
        const cover = serviceImage(group.title, group.cover);
        return <article className="service-card" key={index}>
          {cover && <div className="service-art"><img className={cover.startsWith("/media/brand/") ? "service-brand-art" : undefined} src={cover} alt="" loading="lazy" /></div>}
          <h3>{group.title}</h3>
          <p>{group.description}</p>
          {(group.items.length > 0 || (group.itemLinks?.length ?? 0) > 0) && <ul>
            {group.items.map((item, itemIndex) => <li key={`item-${itemIndex}`}>
              {Object.hasOwn(projectLinks, item) ? <a className="text-link" href={projectLinks[item]}>{item}</a> : item}
            </li>)}
            {(group.itemLinks ?? []).map((itemLink, linkIndex) => <li key={`link-${linkIndex}`}>
              <LinkPreview link={itemLink}>{itemLink.text} ↗</LinkPreview>
            </li>)}
          </ul>}
          {group.workLink && <div className="service-work-link">
            <LinkPreview link={{
              text: group.title,
              url: group.workLink,
              title: group.workTitle || group.title,
              description: group.workDescription || group.description,
              image: cover,
            }}>
              View Work ↗<span className="sr-only"> for {group.title}</span>
            </LinkPreview>
          </div>}
        </article>;
      })}
    </div>
  </>;
}
