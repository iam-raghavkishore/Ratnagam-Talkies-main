import type { Metadata } from "next";
import { getPublicSiteOrigin } from "../lib/site-origin";
import "./globals.css";

function resolveSiteUrl() {
  return new URL(getPublicSiteOrigin());
}

const defaultTitle = "Ratnagam Talkies | Stories That Live On";
const defaultDescription = "Ratnagam Talkies is an independent production studio in Patna working across live-action cinema, AI filmmaking, animation, and creative advertising.";

export const metadata: Metadata = {
  metadataBase: resolveSiteUrl(),
  title: {
    default: defaultTitle,
    template: "%s | Ratnagam Talkies",
  },
  description: defaultDescription,
  openGraph: {
    type: "website",
    siteName: "Ratnagam Talkies",
    title: defaultTitle,
    description: defaultDescription,
    images: [{ url: "/media/hero.webp", alt: "Ratnagam Talkies — Stories That Live On" }],
  },
  twitter: {
    card: "summary_large_image",
    title: defaultTitle,
    description: defaultDescription,
    images: ["/media/hero.webp"],
  },
  icons: { icon: "/media/emblem.webp" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
