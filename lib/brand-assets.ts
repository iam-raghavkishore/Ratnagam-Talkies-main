export const brandAssets = [
  { name: "Red emblem", src: "/media/brand/emblem-red.webp" },
  { name: "White emblem", src: "/media/brand/emblem-white.webp" },
  { name: "Red studio logo", src: "/media/brand/combination-red.webp" },
  { name: "White studio logo", src: "/media/brand/combination-white.webp" },
  { name: "Red wordmark", src: "/media/brand/wordmark-red.webp" },
  { name: "White wordmark", src: "/media/brand/wordmark-white.webp" },
  { name: "Monochrome logo", src: "/media/brand/monochromatic.webp" },
  { name: "Inverse monochrome logo", src: "/media/brand/monochromatic-inverse.webp" },
  { name: "Secondary logo", src: "/media/brand/secondary.webp" },
  { name: "Secondary logo artwork", src: "/media/brand/secondary-clean.webp" },
  { name: "Brand identity sheet", src: "/media/brand/details.webp" },
  { name: "Agam Anand — Visiting card", src: "/media/brand/agam-anand-card.webp" },
  { name: "Jatin Baranwal — Visiting card", src: "/media/brand/jatin-baranwal-card.webp" },
  { name: "Jatin Baranwal — Portrait", src: "/media/brand/jatin-baranwal-portrait.webp" },
  { name: "Agam Anand — Author portrait", src: "/media/agam/agam-author.webp" },
  { name: "Agam Anand — 4-panel banner", src: "/media/agam/agam-banner.webp" },
  { name: "Ratnagam Talkies — Hero landscape", src: "/media/hero.webp" },
  { name: "Populess — MTV Short Film", src: "/media/work/populess-mtv.webp" },
  { name: "Writing & Mentorship — Cover", src: "/media/work/writing-mentorship.webp" },
  { name: "Vanix E-Charger — Advertisement film", src: "/media/work/advertisement-film.webp" },
  { name: "Huda Beauty — AI Commercial", src: "/media/work/huda-beauty-ai.webp" },
  { name: "Gucci — Brand Commercial", src: "/media/work/gucci-ad.webp" },
  { name: "Orka Headphones — Commercial", src: "/media/work/orka-headphones.webp" },
  { name: "Adobe — Brand Commercial", src: "/media/work/adobe-ad.webp" },
  { name: "Bolo Naa — Music Video Cover", src: "/media/work/music-video.webp" },
  { name: "Blacksmith — Micro-Drama", src: "/media/work/jatin-blacksmith.webp" },
  { name: "Dominic — Micro-Drama", src: "/media/work/jatin-dominic.webp" },
  { name: "The Queen Ant Gaze — Micro-Drama", src: "/media/work/jatin-queen-ant-gaze.webp" },
  { name: "The Reckoning — Micro-Drama", src: "/media/work/jatin-reckoning.webp" },
  { name: "Antwerp Diamond Heist — Docudrama", src: "/media/work/jatin-doc-antwerp.webp" },
  { name: "Cash Van Robbery — Docudrama", src: "/media/work/jatin-doc-cash-van.webp" },
  { name: "Bihar Cauliflower — Docudrama", src: "/media/work/jatin-doc-bihar-cauliflower.webp" },
  { name: "Captain Tushar — Docudrama", src: "/media/work/jatin-doc-captain-tushar.webp" },
  { name: "Riyaz Naikoo — Docudrama", src: "/media/work/jatin-doc-riyaz-naikoo.webp" },
  { name: "Liberty Tax — AI UGC Ad", src: "/media/work/jatin-liberty-tax.webp" },
  { name: "B&M Electrical — AI UGC Ad", src: "/media/work/jatin-bm-electrical.webp" },
  { name: "Lumara Viso FaceMask — AI UGC Ad", src: "/media/work/jatin-lumara-viso.webp" },
  { name: "Apexum RX Serum — AI UGC Ad", src: "/media/work/jatin-apexum-rx.webp" },
] as const;

export function isBrandAsset(path: string) {
  return brandAssets.some(asset => asset.src === path);
}

export function isUploadedCover(path: string) {
  return /^\/media\/cover\/[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/.test(path);
}

export function isLocalMediaAsset(path: string) {
  return path === "/media/hero.webp"
    || path === "/media/production.webp"
    || path === "/media/docudrama.webp"
    || /^\/media\/(?:work|links)\/[\w-]+\.webp$/.test(path);
}
