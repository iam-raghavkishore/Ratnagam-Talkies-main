import { z } from "zod";
import { isBrandAsset, isLocalMediaAsset, isUploadedCover } from "./brand-assets";

function isHttpsUrl(value: string) {
  try { return new URL(value).protocol === "https:"; }
  catch { return false; }
}

export const secureUrl = z.string().trim().max(1000).refine(value => !value || isHttpsUrl(value), "Use a complete HTTPS URL.");

const required = (limit: number) => z.string().trim().min(1).max(limit);
const requiredHttpsUrl = z.string().trim().min(1, "Enter a complete HTTPS URL.").max(1000).refine(isHttpsUrl, "Use a complete HTTPS URL.");

export const profileLinkSchema = z.object({
  text: required(80),
  url: requiredHttpsUrl,
  title: z.string().trim().max(120).default(""),
  description: z.string().trim().max(320).default(""),
  image: z.string().trim().max(1000).refine(
    path => !path || isBrandAsset(path) || isUploadedCover(path) || isLocalMediaAsset(path) || isHttpsUrl(path),
    "Use an HTTPS image URL or available brand artwork.",
  ).default(""),
});

const person = z.object({
  name: required(80), role: required(80), url: secureUrl,
  bio: z.string().trim().max(2500).default(""),
  credentials: z.string().trim().max(800).default(""),
  workLink: secureUrl.default(""),
  photo: z.string().refine(path => !path || isBrandAsset(path) || isUploadedCover(path), "Choose a valid profile image.").default(""),
  links: z.array(profileLinkSchema).max(12).default([]),
});

export const studioSchema = z.object({
  heroDescription: required(250),
  about: required(2000),
  email: z.string().trim().email("Enter a valid studio email.").max(150),
  instagram: secureUrl,
  team: z.array(person).max(8),
  showJournal: z.boolean(),
});

export const servicesSchema = z.array(z.object({
  title: required(80),
  description: required(320),
  items: z.array(required(100)).max(15),
  itemLinks: z.array(profileLinkSchema).max(15).default([]),
  workLink: secureUrl.default(""),
  workTitle: z.string().trim().max(120).default(""),
  workDescription: z.string().trim().max(320).default(""),
  cover: z.string().refine(
    path => !path || isBrandAsset(path) || isUploadedCover(path) || isLocalMediaAsset(path) || isHttpsUrl(path),
    "Choose a valid cover image.",
  ).default(""),
})).max(12);

export type ProfileLink = z.infer<typeof profileLinkSchema>;
export type StudioContent = z.infer<typeof studioSchema>;
export type Services = z.infer<typeof servicesSchema>;
export type CustomContent = { studio: StudioContent; services: Services };

export const sectionSchemas = { studio: studioSchema, services: servicesSchema };

export const defaultContent: CustomContent = {
  studio: {
    heroDescription: "A creative production company working across cinema, AI filmmaking, advertising, and digital content.",
    about: "Ratnagam Talkies is a creative production company based in Patna. We bring together cinema, storytelling, and AI to make short films, branded content, and original digital productions. Our work spans live action, animation, and hybrid production, with a focus on visual storytelling and ideas built for each format.",
    email: "theratnagamtalkies@gmail.com",
    instagram: "https://www.instagram.com/ratnagamtalkies/",
    team: [
      {
        name: "Agam Anand", role: "Founder · Novelist, Screenwriter, Actor & Filmmaker", url: "https://www.instagram.com/agamanentity?cnvx=dHltZTgzbzl1NWtp&utm_source=qr",
        bio: "In Agam Anand’s first book, A Non-Entity, a boy turns to films and cricket to make sense of his life. Six years later, Anand appeared on screen in Woh Khaas, playing a businessman who takes a day off and finds his routine turned upside down.\n\nAfter a degree in Accounts and a master’s in Kolkata, he spent more than a year in banking before leaving to pursue writing and performance. His work spans stand-up comedy, serialised audio fiction on Kuku FM, independent cinema, and creative ventures through Ratnagam Talkies and Digi Ritual.",
        credentials: "Founder, Ratnagam Talkies (2026) · Co-Founder, Digi Ritual Pvt. Ltd.\nAuthor of A Non-Entity (2015) & The Colossal Illusion (2019 — US TCK Reader’s Choice Best Romantic Novel, NE8x Lit Fest Author of the Year)\nCreator & Director of Woh Khaas (9M+ views, 6 OTT platforms, Paus UK & Meihodo US Award) & Populess (MTV)\n700+ audio episodes for Kuku FM · 20+ AI & live-action micro-dramas",
        workLink: "https://filmfreeway.com/AuthorAgamAnand",
        photo: "/media/agam/agam-author.webp",
        links: [
          {
            text: "Digi Ritual",
            url: "https://digiritual.com/",
            title: "DigiRitual – A Digital Marketing Company And A Digital Partner Of Ratnagam",
            description: "Social Media Marketing, Google Ads Services, Website Design Services, SEO Services and AI Video Generation and Editing",
            image: "/media/links/digi-ritual.webp",
          },
          {
            text: "Ratnagam Talkies",
            url: "https://ratnagamtalkies.com",
            title: "Ratnagam Talkies — Stories That Live On",
            description: "Independent production studio working across live-action cinema, AI filmmaking, micro-dramas, and branded content.",
            image: "/media/hero.webp",
          },
          {
            text: "Woh Khaas",
            url: "https://linktr.ee/wohkhaas",
            title: "Woh Khaas (2021) — Dual-Audio Short Film",
            description: "9M+ combined views across 6 OTT platforms. Paus Premieres Festival UK & Meihodo International Youth Visual Media Festival US award winner.",
            image: "/media/links/woh-khaas.webp",
          },
          {
            text: "A Non-Entity",
            url: "https://www.amazon.in/Non-Entity-Contemporary-English-Fiction-ebook/dp/B0172Q0ODW?dplnkId=9943a249-5727-4d1a-b330-ac120497583a&nodl=1",
            title: "A Non-Entity — Debut Novella (2015)",
            description: "Widely recognised as Bihar’s first contemporary English novella, following Rajat Verma through cricket and cinema.",
            image: "/media/links/a-non-entity.webp",
          },
          {
            text: "The Colossal Illusion",
            url: "https://www.amazon.in/Colossal-Illusion-Agam-Anand-ebook/dp/1643248235?dplnkId=6ea339b0-1a6f-439c-aaa0-524564ad15aa&nodl=1&th=1&psc=1",
            title: "The Colossal Illusion — Novel (2019)",
            description: "Amazon India Top 100 bestseller within 24 hours; Best Romantic Novel at the US TCK Reader’s Choice Awards.",
            image: "/media/links/the-colossal-illusion.webp",
          },
          {
            text: "Instagram",
            url: "https://www.instagram.com/agamanentity?cnvx=dHltZTgzbzl1NWtp&utm_source=qr",
            title: "Agam Anand (@agamanentity) on Instagram",
            description: "Author, filmmaker, actor, and founder of Ratnagam Talkies.",
            image: "/media/links/agam-instagram.webp",
          },
          {
            text: "LinkedIn",
            url: "https://www.linkedin.com/in/agam-anand?utm_source=share_via&utm_content=profile&utm_medium=member_ios",
            title: "Agam Anand on LinkedIn",
            description: "Founder at Ratnagam Talkies & Co-Founder at Digi Ritual Pvt. Ltd.",
            image: "/media/links/agam-linkedin.webp",
          },
          {
            text: "FilmFreeway",
            url: "https://filmfreeway.com/AuthorAgamAnand",
            title: "Agam Anand — FilmFreeway Profile",
            description: "Festival selections, credits, and filmography including Woh Khaas.",
            image: "/media/links/agam-filmfreeway.webp",
          },
          {
            text: "YouTube",
            url: "https://youtube.com/@artistagamanand?si=Z9bQdMhUWSGhyK7j",
            title: "Agam Anand (@artistagamanand) on YouTube",
            description: "Films, stand-up, commercials, and creative video releases.",
            image: "/media/links/agam-youtube.webp",
          },
          {
            text: "Facebook",
            url: "https://www.facebook.com/share/1EDR97YjiX/?mibextid=wwXIfr",
            title: "Agam Anand on Facebook",
            description: "Updates on books, films, and studio productions.",
            image: "/media/links/agam-facebook.webp",
          },
          {
            text: "X (@agamanentity)",
            url: "https://x.com/agamanentity?s=11",
            title: "Agam Anand (@AgamAnEntity) on X",
            description: "Author of two Novels | Filmmaker | Dreamer | Standup Artist | Actor | Cinephile.",
            image: "/media/links/agam-x.webp",
          },
        ],
      },
      {
        name: "Jatin Baranwal", role: "Operations Head · Video Editor, Producer & YouTube Strategist", url: "https://www.linkedin.com/in/jatinbaranwal",
        bio: "Jatin Baranwal is a Video Editor, Producer, and YouTube Strategist whose storytelling journey began at 16 when his technology blog was featured in Deccan Chronicle (2016). After earning a B.A. in Mass Communication (2020), he gained editorial and production experience across Zee News, Dainik Jagran, Cypher Media Solutions, and Awaz The Voice (2022–2025).\n\nIn Ground Report–Journalism, he covered Mahakumbh 2025, Lok Sabha Elections 2024, World Book Fair, and Jashn-e-Rekhta, launched 'Aisa Bhi Hota Hai', worked on 'The Matrix', and was invited to dine with National Security Advisor Shri Ajit Doval in recognition of his work.\n\nAlongside scaling his YouTube channel Mandbuddhi Balak to 120K+ subscribers, he serves as Head of Operations at Ratnagam Talkies—leading Fictional Micro-Dramas (Blacksmith, Dominic, The Queen Ant Gaze, The Reckoning), Non-Fiction Docudramas (Antwerp Diamond Heist, Cash Van Robbery, Bihar Cauliflower, Captain Tushar, Riyaz Naikoo), and AI UGC Advertisements (Liberty Tax, B&M Electrical, Lumara Viso FaceMask, Apexum RX Serum).",
        credentials: "Head of Operations, Ratnagam Talkies · Ground Report–Journalism & Associate Producer, Awaz The Voice (2022–2025)\nCreator, Mandbuddhi Balak (120K+ YouTube Subscribers) · Featured in Deccan Chronicle (2016)\nTools: Premiere Pro, After Effects, Final Cut Pro, DaVinci Resolve & Generative AI workflows\nEducation: B.A. in Mass Communication (Kasturi Ram College of Higher Education, 2020) · Patna, Bihar · Jatinbaranwal00@gmail.com", workLink: "https://www.youtube.com/@mandbuddhibalak", photo: "/media/brand/jatin-baranwal-portrait.webp",
        links: [
          {
            text: "Mandbuddhi Balak",
            url: "https://www.youtube.com/@mandbuddhibalak",
            title: "Mandbuddhi Balak — YouTube Channel (120K+ Subscribers)",
            description: "Storytelling channel scaled to over 120K subscribers covering mysterious creatures, monsters, and fictional survival guides.",
            image: "/media/links/jatin-youtube.webp",
          },
          {
            text: "LinkedIn",
            url: "https://www.linkedin.com/in/jatinbaranwal",
            title: "Jatin Baranwal on LinkedIn",
            description: "Head of Operations at Ratnagam Talkies · Video Editor & YouTube Strategist.",
            image: "/media/links/jatin-linkedin.webp",
          },
          {
            text: "Instagram",
            url: "https://www.instagram.com/jatinbaranwal",
            title: "Jatin Baranwal (@jatinbaranwal) on Instagram",
            description: "Video Editor, Producer, YouTube Strategist & Head of Operations at Ratnagam Talkies.",
            image: "/media/links/jatin-instagram.webp",
          },
          {
            text: "Facebook",
            url: "https://www.facebook.com/jatinbaranwal",
            title: "Jatin Baranwal on Facebook",
            description: "Updates on video production, journalism, and Ratnagam Talkies.",
            image: "/media/links/jatin-facebook.webp",
          },
          {
            text: "Twitter (X)",
            url: "https://x.com/JatinBaranwal",
            title: "Jatin Baranwal (@JatinBaranwal) on X",
            description: "Video Editor, Producer & YouTube Strategist.",
            image: "/media/links/jatin-x.webp",
          },
          {
            text: "YouTube",
            url: "https://www.youtube.com/@mandbuddhibalak",
            title: "Mandbuddhi Balak — YouTube Channel (120K+ Subscribers)",
            description: "Jatin Baranwal’s YouTube channel scaled to 120K+ subscribers.",
            image: "/media/links/jatin-youtube.webp",
          },
          {
            text: "Deccan Chronicle",
            url: "https://www.deccanchronicle.com/",
            title: "Deccan Chronicle — News Headlines & Top Stories",
            description: "National English daily that featured Jatin Baranwal’s technology blog in 2016.",
            image: "/media/links/deccan-chronicle.webp",
          },
          {
            text: "Zee News",
            url: "https://zeenews.india.com/",
            title: "Zee News — Latest News, Breaking News & Videos",
            description: "National television and digital news network where Jatin gained experience in journalism and video production.",
            image: "/media/links/zee-news.webp",
          },
          {
            text: "Dainik Jagran",
            url: "https://www.jagran.com/",
            title: "Dainik Jagran — Hindi News & Digital Media",
            description: "India’s leading Hindi news publication where Jatin worked across editorial and video operations.",
            image: "/media/links/dainik-jagran.webp",
          },
          {
            text: "Awaz The Voice",
            url: "https://www.awazthevoice.in/",
            title: "Awaz The Voice — News & Documentary Storytelling",
            description: "Media platform where Jatin launched 'Aisa Bhi Hota Hai' and worked on 'The Matrix'.",
            image: "/media/links/awaz-the-voice.webp",
          },
          {
            text: "Ratnagam Talkies",
            url: "https://ratnagamtalkies.com",
            title: "Ratnagam Talkies — Stories That Live On",
            description: "Independent production studio working across live-action cinema, AI filmmaking, micro-dramas, and branded content.",
            image: "/media/hero.webp",
          },
        ],
      },
    ],
    showJournal: true,
  },
  services: [
    {
      title: "Film & Animation",
      description: "Story development and production for short films, documentaries, and animated projects.",
      items: ["Live-action film", "AI film", "Hybrid film", "Documentary & docudrama", "2D & 3D animation"],
      itemLinks: [],
      cover: "https://i.ytimg.com/vi/7He7YGRfomQ/maxresdefault.jpg",
      workLink: "https://youtu.be/7He7YGRfomQ?si=fcYlh2eIpgrhC6K4",
      workTitle: "In Pursuit of Happy Being — Documentary Film",
      workDescription: "English documentary celebrating a decade of Trinity Global School, Patna, directed by Agam Anand.",
    },
    {
      title: "Advertisement Film",
      description: "Concept-led visual campaigns, advertisement films, and branded content for digital audiences.",
      items: ["Live-action advertising", "AI advertising", "Branded content"],
      itemLinks: [],
      cover: "/media/work/advertisement-film.webp",
      workLink: "https://drive.google.com/file/d/1P-CHpZqXn6S2bBci90MhtSezzxni-uX6/view?usp=sharing",
      workTitle: "Advertisement Film — Vanix E-Charger",
      workDescription: "Commercial advertisement film produced for Vanix E-Charger.",
    },
    {
      title: "Music Videos",
      description: "Visual treatments and production for music releases.",
      items: ["Live-action music video", "AI music video"],
      itemLinks: [],
      cover: "/media/work/music-video.webp",
      workLink: "https://youtu.be/ItloJRFPaUA",
      workTitle: "Bolo Naa Recreation (12th Fail Cover) — Agam Anand",
      workDescription: "Music video recreation featuring Agam Anand and Catherine Blen.",
    },
    {
      title: "Series & Vertical Content",
      description: "Hybrid series that blend AI and live action, plus vertical reels using live action, AI, and 2D or 3D animation.",
      items: ["Hybrid microdramas", "Hybrid web series", "Reels & short-form"],
      itemLinks: [],
      cover: "https://images.cdn.kukufm.com/f:webp/https://kukufm.s3.amazonaws.com/banners/7947c4ef-a295-43d5-a715-472aee4ad29a.png",
      workLink: "https://links.kukufm.com/2sYzUh",
      workTitle: "Duniya Ki Sabse Badi Heist — Kuku FM Microdrama",
      workDescription: "2-minute vertical Hindi micro-drama based on the 2003 Antwerp Diamond Heist.",
    },
    {
      title: "Post & Full Production",
      description: "Production support from the first brief through delivery.",
      items: ["Video editing", "Sound design", "Custom end-to-end production"],
      itemLinks: [],
      cover: "https://i.ytimg.com/vi/f5gYAjNDQ9Q/maxresdefault.jpg",
      workLink: "https://linktr.ee/wohkhaas",
      workTitle: "Woh Khaas — Dual-Audio Short Film",
      workDescription: "9M+ views across 6 OTT platforms. Written, directed, produced, and starring Agam Anand.",
    },
    {
      title: "Writing & Mentorship",
      description: "Guided practice for writers developing stories for the page and the screen.",
      items: ["Novel-writing mentorship", "Screenplay writing workshop", "Creative writing workshop"],
      itemLinks: [],
      cover: "/media/work/writing-mentorship.webp",
      workLink: "",
      workTitle: "",
      workDescription: "",
    },
    {
      title: "Books",
      description: "Published fiction and literary works by Agam Anand, including A Non-Entity (2015) and The Colossal Illusion (2019).",
      items: [],
      itemLinks: [
        {
          text: "A Non-Entity (Amazon)",
          url: "https://www.amazon.in/Non-Entity-Contemporary-English-Fiction-ebook/dp/B0172Q0ODW?dplnkId=9943a249-5727-4d1a-b330-ac120497583a&nodl=1",
          title: "A Non-Entity — Debut Novella (2015)",
          description: "Widely recognised as Bihar’s first contemporary English novella, following Rajat Verma through cricket and cinema.",
          image: "/media/links/a-non-entity.webp",
        },
        {
          text: "The Colossal Illusion (Amazon)",
          url: "https://www.amazon.in/Colossal-Illusion-Agam-Anand-ebook/dp/1643248235?dplnkId=6ea339b0-1a6f-439c-aaa0-524564ad15aa&nodl=1&th=1&psc=1",
          title: "The Colossal Illusion — Novel (2019) on Amazon",
          description: "Amazon India Top 100 bestseller within 24 hours; Best Romantic Novel at the US TCK Reader’s Choice Awards.",
          image: "/media/links/the-colossal-illusion.webp",
        },
        {
          text: "The Colossal Illusion (Flipkart)",
          url: "https://www.flipkart.com/the-colossal-illusion/p/itmf85kqn4hcqzvx",
          title: "The Colossal Illusion — Novel (2019) on Flipkart",
          description: "Read or order Agam Anand’s award-winning novel The Colossal Illusion on Flipkart.",
          image: "/media/links/the-colossal-illusion.webp",
        },
      ],
      cover: "/media/links/the-colossal-illusion.webp",
      workLink: "https://www.amazon.in/Colossal-Illusion-Agam-Anand-ebook/dp/1643248235?dplnkId=6ea339b0-1a6f-439c-aaa0-524564ad15aa&nodl=1&th=1&psc=1",
      workTitle: "The Colossal Illusion — Novel by Agam Anand",
      workDescription: "Amazon India Top 100 bestseller & US TCK Reader’s Choice Best Romantic Novel winner. Also available on Flipkart & A Non-Entity (2015).",
    },
  ],
};

export const serviceFormats: Record<string, string> = {
  "Hybrid microdramas": "Microdrama",
  "Hybrid web series": "Web series",
  "Video editing": "Post-production",
  "Sound design": "Post-production",
  "Custom end-to-end production": "Production portfolio",
  "Novel-writing mentorship": "Writing & workshops",
  "Screenplay writing workshop": "Writing & workshops",
  "Creative writing workshop": "Writing & workshops",
};
