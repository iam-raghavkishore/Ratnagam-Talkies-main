"use client";

import { useSyncExternalStore, type MouseEvent } from "react";
import { LinkPreview } from "./link-preview";
import { serviceCatalogueUrl, serviceImage } from "../lib/service-catalogue";
import type { Services } from "../lib/studio-content";

function subscribeSearch(callback: () => void) {
  window.addEventListener("popstate", callback);
  return () => window.removeEventListener("popstate", callback);
}

function getSearchSnapshot() {
  return window.location.search;
}

function getServerSearchSnapshot() {
  return "";
}

export default function StudioServices({ services, projectLinks }: { services: Services; projectLinks: Record<string, string> }) {
  const search = useSyncExternalStore(subscribeSearch, getSearchSnapshot, getServerSearchSnapshot);
  const categories = [...new Set(services.map(service => service.title))];
  const requested = search ? new URLSearchParams(search).get("service") || "" : "";
  const selected = categories.includes(requested) ? requested : "";
  const visible = selected ? services.filter(service => service.title === selected) : services;

  function chooseService(event: MouseEvent<HTMLAnchorElement>, title?: string) {
    event.preventDefault();
    if (typeof window === "undefined") return;
    window.history.pushState(null, "", serviceCatalogueUrl(title));
    window.dispatchEvent(new PopStateEvent("popstate"));
  }

  return <>
    <nav className="work-filters service-filters" aria-label="Service category">
      <a href={serviceCatalogueUrl()} aria-current={selected ? undefined : "page"} onClick={event => chooseService(event)}>All Services</a>
      {categories.map(title => <a key={title} href={serviceCatalogueUrl(title)} aria-current={selected === title ? "page" : undefined} onClick={event => chooseService(event, title)}>{title}</a>)}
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
