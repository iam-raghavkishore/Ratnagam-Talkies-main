"use client";

import { useEffect } from "react";
import { SiteFooter, SiteHeader } from "../components/portfolio-shell";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error("Application error", error);
  }, [error]);

  return <>
    <SiteHeader />
    <main className="wrap entry-main">
      <p className="eyebrow">Temporary issue</p>
      <h1>Something went wrong</h1>
      <p className="entry-summary">This page could not be loaded right now. Please try again.</p>
      <div className="hero-actions">
        <button className="button solid" type="button" onClick={reset}>Try Again</button>
        <a className="button outline" href="/">Back to the Studio</a>
      </div>
    </main>
    <SiteFooter />
  </>;
}
