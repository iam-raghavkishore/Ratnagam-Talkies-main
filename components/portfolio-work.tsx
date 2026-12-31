"use client";

import { useState, useSyncExternalStore } from "react";
import { LinkPreview } from "./link-preview";
import { ProjectMedia } from "./portfolio-shell";
import { kinds, type Entry } from "../lib/portfolio";

const filters = [
  { key: "all", label: "All Work" },
  { key: "studio", label: "Studio Work" },
  { key: "personal", label: "Personal" },
  { key: "group", label: "Group" },
] as const;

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

export default function PortfolioWork({ entries }: { entries: Pick<Entry, "id" | "kind" | "category" | "cover" | "title" | "summary" | "link">[] }) {
  const [filter, setFilter] = useState<(typeof filters)[number]["key"]>("all");
  const search = useSyncExternalStore(subscribeSearch, getSearchSnapshot, getServerSearchSnapshot);
  const requestedFormat = search ? new URLSearchParams(search).get("format") || "" : "";

  const filteredByKind = entries.filter(entry => filter === "all" || entry.kind === filter);
  const available = [...new Set(filteredByKind.map(entry => entry.category))].filter(Boolean).sort();
  const format = available.includes(requestedFormat) ? requestedFormat : "";
  const filtered = filteredByKind.filter(entry => !format || entry.category === format);

  function selectFormat(nextFormat: string) {
    if (typeof window === "undefined") return;
    const url = new URL(window.location.href);
    if (nextFormat) url.searchParams.set("format", nextFormat);
    else url.searchParams.delete("format");
    window.history.replaceState(null, "", url.pathname + url.search + url.hash);
    window.dispatchEvent(new PopStateEvent("popstate"));
  }

  return <>
    <div className="work-controls">
      <div className="work-filters" role="group" aria-label="Project type">
        {filters.map(item => <button type="button" key={item.key} aria-pressed={filter === item.key} onClick={() => { setFilter(item.key); selectFormat(""); }}>{item.label}</button>)}
      </div>
      {available.length > 0 && <label className="format-control"><span className="sr-only">Project category</span>
        <select value={format} onChange={event => selectFormat(event.target.value)}>
          <option value="">All categories</option>
          {available.map(category => <option key={category} value={category}>{category}</option>)}
        </select>
      </label>}
    </div>
    {!filtered.length && <p className="empty-public" role="status">No {filter === "personal" ? "personal projects" : filter === "group" ? "group projects" : "projects"} have been published here yet.</p>}
    <div className="work-grid">
      {filtered.map(entry => <article key={entry.id} className="project-card">
        <a className="project-link" href={`/entry/${entry.id}`}>
          <ProjectMedia cover={entry.cover} />
          <div className="project-caption">
            <p className="project-category">{entry.category || kinds[entry.kind]}</p>
            <h3>{entry.title}</h3>
            {entry.summary && <p className="project-summary">{entry.summary}</p>}
          </div>
        </a>
        {entry.link && <div className="project-card-footer">
          <LinkPreview link={{ text: entry.title, url: entry.link, title: entry.title, description: entry.summary, image: entry.cover }}>
            Open Work ↗
          </LinkPreview>
        </div>}
      </article>)}
    </div>
  </>;
}
