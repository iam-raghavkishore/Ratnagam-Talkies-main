"use client";

import { useRef } from "react";

type NavLink = { href: string; label: string; id: string };

export default function MobileNav({ navigation, activePage }: { navigation: readonly NavLink[]; activePage?: string }) {
  const detailsRef = useRef<HTMLDetailsElement>(null);

  function close() {
    if (detailsRef.current) detailsRef.current.open = false;
  }

  return <details className="mobile-nav" ref={detailsRef}>
    <summary aria-label="Open navigation"><span></span><span></span></summary>
    <nav aria-label="Mobile navigation">
      {navigation.map(link => <a key={link.href} href={link.href} aria-current={link.id === activePage ? "page" : undefined} onClick={close}>{link.label}</a>)}
      <a href="/#contact" onClick={close}>Contact</a>
    </nav>
  </details>;
}
