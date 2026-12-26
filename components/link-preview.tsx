"use client";

import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from "react";
import type { ProfileLink } from "../lib/studio-content";

function linkDomain(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

export function LinkPreview({ link, children, linkClassName = "rich-link" }: { link: ProfileLink; children: ReactNode; linkClassName?: string }) {
  const wrapRef = useRef<HTMLSpanElement>(null);
  const [open, setOpen] = useState(false);
  const [shiftX, setShiftX] = useState(0);
  const [openBelow, setOpenBelow] = useState(false);
  const domain = linkDomain(link.url);

  function updatePlacement() {
    const rect = wrapRef.current?.getBoundingClientRect();
    if (!rect) return;
    const vw = window.innerWidth;
    const cardWidth = Math.min(360, vw - 32);
    const overflowRight = rect.left + cardWidth - (vw - 16);
    const rawShift = overflowRight > 0 ? -overflowRight : 0;
    const clampedShift = Math.max(16 - rect.left, rawShift);
    setShiftX(Math.round(clampedShift));
    setOpenBelow(rect.top < 300);
  }

  useEffect(() => {
    if (!open) return;
    function onPointerDown(event: PointerEvent) {
      if (wrapRef.current && !wrapRef.current.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    if (typeof window !== "undefined" && window.matchMedia("(hover: none)").matches && !open) {
      event.preventDefault();
      updatePlacement();
      setOpen(true);
    }
  }

  const cardClasses = [
    "link-preview-card",
    openBelow ? "preview-open-below" : "",
    open ? "preview-open" : "",
  ].filter(Boolean).join(" ");

  return <span
    className="rich-link-wrap"
    ref={wrapRef}
    onMouseEnter={updatePlacement}
    onFocus={updatePlacement}
  >
    <a className={linkClassName} href={link.url} target="_blank" rel="noreferrer" onClick={handleClick}>{children}</a>
    <span className={cardClasses} role="tooltip" style={{ ["--preview-shift" as string]: `${shiftX}px` }}>
      {link.image && <span className="link-preview-media">
        <img src={link.image} alt="" loading="lazy" />
      </span>}
      <span className="link-preview-body">
        <strong className="link-preview-title">{link.title || link.text}</strong>
        {link.description && <span className="link-preview-desc">{link.description}</span>}
        <span className="link-preview-domain">{domain}</span>
      </span>
    </span>
  </span>;
}
