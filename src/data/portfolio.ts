import { Globe, Sparkles, Stethoscope, Church, Dumbbell, Briefcase, HeartPulse, Eye, CalendarDays, Building2 } from "lucide-react";

import vieraAmberImg from "@/assets/portfolio/viera-amber.webp";
import innerspaceImg from "@/assets/portfolio/innerspace-interior-design.webp";
import discoveryImg from "@/assets/portfolio/the-discovery-church.png";
import fitnessReligionImg from "@/assets/portfolio/fitness-religion.webp";
import digitechImg from "@/assets/portfolio/digitech-strategist.webp";
import fitnessReligionFilmPoster from "@/assets/portfolio/film/fitness-religion-poster.webp";
import fitnessReligionTeaserMp4 from "@/assets/portfolio/film/fitness-religion-teaser.mp4";
import fitnessReligionTeaserWebm from "@/assets/portfolio/film/fitness-religion-teaser.webm";
import fitnessReligionReelPoster from "@/assets/portfolio/film/fitness-religion-reel-poster.webp";
import vieraAmberFilmPoster from "@/assets/portfolio/film/viera-amber-poster.webp";
import vieraAmberTeaserMp4 from "@/assets/portfolio/film/viera-amber-teaser.mp4";
import vieraAmberTeaserWebm from "@/assets/portfolio/film/viera-amber-teaser.webm";

/**
 * Screenshots not imported above are picked up by file name, so adding one
 * is just dropping `src/assets/portfolio/<project id>.webp` (or .png/.jpg)
 * into the folder: e.g. `mh-eyewear.webp` for M & H Eyewear.
 */
const screenshots = import.meta.glob("/src/assets/portfolio/*.{png,jpg,jpeg,webp}", {
  eager: true,
  query: "?url",
  import: "default",
}) as Record<string, string>;
export const screenshot = (id: string): string | undefined =>
  Object.entries(screenshots).find(([path]) => path.split("/").pop()!.replace(/\.[a-z]+$/, "") === id)?.[1];

/**
 * What a visitor needs, in the order they are offered. A project lists the
 * needs it proves, first one primary. The Our Work filter, the order of the
 * results and the homepage strip all read from this, so a visitor who arrives
 * with a problem gets the closest build first instead of a gallery.
 *
 * Only list a need a project demonstrably covers: each one is read off the
 * live site, not claimed.
 */
export type Need = "brand" | "commerce" | "booking" | "registration" | "ai" | "community";

export const NEEDS: { id: Need; label: string }[] = [
  { id: "brand", label: "Brand or company site" },
  { id: "commerce", label: "Selling online" },
  { id: "booking", label: "Bookings" },
  { id: "registration", label: "Registration and events" },
  { id: "ai", label: "AI in the product" },
  { id: "community", label: "Community and content" },
];

/**
 * Projects taken off the portfolio on purpose. An edit saved in /admin before
 * the removal can still list them, and the admin list wins over this file,
 * so usePortfolio drops these ids whatever the saved list says.
 */
export const RETIRED_PROJECT_IDS: ReadonlySet<string> = new Set(["ecopath", "everything-household"]);

export const needLabel = (id: Need) => NEEDS.find((n) => n.id === id)?.label ?? id;

export interface PortfolioProject {
  id: string;
  /** Brand name only. Never a URL — see `displayDomain`. */
  title: string;
  category: string;
  description: string;
  tags: string[];
  /** What this build proves, primary first. Drives the Our Work filter and ordering. */
  needs?: Need[];
  /** Live address. Left out until DCH confirms it; the tile then shows no link. */
  url?: string;
  /**
   * What the reader is shown in place of the raw URL.
   *
   * Some of these builds are hosted on a platform subdomain. The host is an
   * implementation detail of where a build currently sits, not part of the
   * client's brand, and printing it on a portfolio tile advertises the
   * hosting rather than the work. The link still points at the real address;
   * only the label is the brand's own.
   */
  displayDomain: string;
  icon: typeof Globe;
  image?: string;
  /** Tailwind object-position for the screenshot crop, when top-left cuts the point off. */
  imagePosition?: string;

  /**
   * The narrative, as structured facts rather than paragraphs. Projects with a
   * story are featured on Our Work; the rest appear in its grid.
   */
  story?: {
    /** The constraint that made the build hard. One sentence. */
    problem: string;
    /** The systems built to answer it. Three, short — these are read as chips. */
    built: string[];
    /** What exists now. Quoted from the live site or countable from it. */
    outcome: string;
  };

  /**
   * A film shown with the project: one DCH produced, or the client's own film
   * that the site DCH built showcases (`credit` says which, and the labels
   * follow it so DCH never claims a film it did not make). The teaser is a short silent loop cut
   * from it. The film and reel are adaptive streams (HLS master playlists in
   * public/media, made by scripts/site-images/encode-hls.sh) that only load
   * when the visitor presses play.
   */
  film?: {
    credit: "dch" | "client";
    /** One line shown under the film. */
    caption: string;
    /** Frame shape; defaults to 16:9. */
    aspect?: "16/9" | "4/3";
    poster: string;
    teaser: { webm: string; mp4: string };
    /** The full film's HLS master playlist. Until set, only the teaser shows. */
    src?: string;
    /** Running time, e.g. "2:17". */
    duration: string;
    /** A vertical social reel shown beside the film (HLS master playlist). */
    reel?: { src: string; poster: string; label: string };
  };
}

export const portfolioProjects: PortfolioProject[] = [
  {
    id: "viera-amber",
    title: "Viera Amber",
    category: "Creative Ecosystem",
    description:
      "A creative ecosystem built for feminine empowerment: five businesses sharing one identity, one codebase and one commerce spine.",
    tags: ["Multi-Brand", "Ecosystem Architecture", "Commerce"],
    needs: ["brand", "commerce"],
    url: "https://vieraamber.com",
    displayDomain: "vieraamber.com",
    icon: Sparkles,
    image: vieraAmberImg,
    story: {
      problem:
        "Five businesses that would normally need five teams, five sites and five tech stacks, and would drift apart the moment they launched.",
      built: ["Shared identity layer", "Cross-brand routing", "One commerce spine"],
      outcome: "Five brands on one platform instead of five. One brand. Five expressions.",
    },
    // Viera Amber's own film, not a DCH production: it showcases their
    // illustration work on the Illustration page of the site DCH built.
    film: {
      credit: "client",
      caption:
        "Time Will Tell, Viera Amber's own illustration film, showcased on the Illustration page of the site we built.",
      aspect: "4/3",
      poster: vieraAmberFilmPoster,
      teaser: { webm: vieraAmberTeaserWebm, mp4: vieraAmberTeaserMp4 },
      duration: "1:03",
      src: "/media/viera-amber/film/master.m3u8",
    },
  },
  {
    id: "innerspace",
    title: "Innerspace",
    category: "Interior Design",
    description:
      "A portfolio and consultation platform for a Nigerian interior design studio, turning a browsing visitor into a booked assessment.",
    tags: ["Portfolio", "Booking", "Design Studio"],
    needs: ["booking", "brand"],
    url: "https://innerspace-innovations.lovable.app/",
    displayDomain: "Innerspace Innovations",
    icon: Globe,
    image: innerspaceImg,
    story: {
      problem:
        "Interior design is bought on trust, before the client can stand in the room they are paying for.",
      built: ["Portfolio architecture", "Consultation booking", "Design assessment"],
      outcome: "Stop guessing your décor. Start designing with clarity.",
    },
  },
  {
    id: "discovery-lagos",
    title: "The Discovery",
    category: "Community",
    description:
      "A digital front door for a congregation: an onboarding flow that welcomes first-time visitors before it asks anything of them.",
    tags: ["Community", "Onboarding", "Events"],
    needs: ["community"],
    url: "https://www.thediscoverylagos.org/",
    displayDomain: "thediscoverylagos.org",
    icon: Church,
    image: discoveryImg,
    story: {
      problem:
        "Someone arriving online has no idea where they fit. A brochure answers the wrong question.",
      built: ["Guided onboarding", "Sermon archive", "Events & community"],
      outcome: "An expression of Global Harvest Churches Worldwide.",
    },
  },
  {
    id: "mh-eyewear",
    title: "M & H Eyewear",
    category: "Optical Retail",
    description:
      "Premium eye care and designer eyewear: AI try-on, a styling quiz and clinic booking wired into one purchase flow.",
    tags: ["E-commerce", "AI Try-On", "Healthcare"],
    needs: ["commerce", "ai", "booking"],
    url: "https://www.mandheyewear.com/",
    displayDomain: "mandheyewear.com",
    icon: Stethoscope,
    image: screenshot("mh-eyewear"),
    story: {
      problem:
        "Frames at ₦1.9M sell on fit, and fit is the one thing that cannot be shipped ahead of the sale.",
      built: ["AI virtual try-on", "Style intelligence quiz", "Clinic booking in-flow"],
      outcome: "145 five-star reviews · 2,800+ frames.",
    },
  },
  {
    id: "fitness-religion",
    title: "The Fitness Religion Company",
    category: "Community & Events",
    description:
      "The platform behind the 2004 M00VE Challenge: registration, leaderboards, event management and sponsor integration, built so many communities and cities can run as one.",
    tags: ["Web Platform", "Event Management", "Community"],
    needs: ["registration", "community"],
    url: "https://www.thefitnessreligioncompany.com.ng/",
    displayDomain: "thefitnessreligioncompany.com.ng",
    icon: Dumbbell,
    image: fitnessReligionImg,
    story: {
      problem:
        "Bringing communities in different cities together around one shared goal, without a separate system for each city.",
      built: ["Registration", "Live leaderboards", "Sponsor integration"],
      // "2004 M00VE Challenge" is the event's name, not a year. It ran in one
      // location; the platform is built to scale to more cities.
      outcome: "Powered the 2004 M00VE Challenge, and built to scale to more cities.",
    },
    film: {
      credit: "dch",
      caption: "We also produced the event film and the 2004 Steps reel for the 2004 M00VE Challenge.",
      poster: fitnessReligionFilmPoster,
      teaser: { webm: fitnessReligionTeaserWebm, mp4: fitnessReligionTeaserMp4 },
      duration: "2:17",
      src: "/media/fitness-religion/film/master.m3u8",
      reel: {
        src: "/media/fitness-religion/reel/master.m3u8",
        poster: fitnessReligionReelPoster,
        label: "2004 Steps reel (0:37)",
      },
    },
  },
  {
    id: "yali-summit",
    title: "YALI Network Nigeria Summit",
    category: "Community & Events",
    description:
      "The registration and sponsorship platform for a national civic summit on AI and digital innovation: five ways to register, five sponsor tiers and a full-day programme for a hybrid event in Lagos.",
    tags: ["Event Registration", "Sponsorship", "Civic Tech"],
    needs: ["registration", "community"],
    url: "https://summit-connect-flow.vercel.app/",
    displayDomain: "YALI Network Nigeria Summit",
    icon: CalendarDays,
    image: screenshot("yali-summit"),
    story: {
      problem:
        "One national summit, five kinds of attendee and sponsors to win, with free places for verified delegates and a ticket for everyone else.",
      built: ["Five-path registration", "Sponsor tiers and inquiry", "Full-day programme"],
      outcome: "Five registration paths, five sponsor tiers and 22 sessions across four sector tracks, on one platform.",
    },
  },
  {
    id: "red-planet-global",
    title: "Red Planet Global Concepts",
    category: "Trade & Industry",
    description:
      "The corporate website for a Lagos trading and consulting company working across healthcare, agriculture, mining and construction: one integrated story, four sector pages and a contact route for each sector.",
    tags: ["Corporate Website", "Multi-Sector", "B2B"],
    needs: ["brand"],
    url: "https://redplanetglobal.net/",
    displayDomain: "redplanetglobal.net",
    icon: Building2,
    image: screenshot("red-planet-global"),
    story: {
      problem:
        "Four industries under one company: each buyer has to find their own sector quickly, without the company looking scattered.",
      built: ["Four sector pages", "Three-capability model", "Sector-routed contact"],
      outcome: "Four sector pages, three shared capabilities and five contact routes, on one site.",
    },
  },
  {
    id: "digitech-strategist",
    title: "The DigiTech Strategist",
    category: "Personal Brand",
    description:
      "Founder Jeremiah Adeyemi's own consulting platform, with paths for professionals, business owners and educators.",
    tags: ["Personal Brand", "Consulting", "Strategy"],
    needs: ["brand"],
    url: "https://thedigitechstrategist.com/",
    displayDomain: "thedigitechstrategist.com",
    icon: Briefcase,
    image: digitechImg,
  },
  {
    id: "veridia",
    title: "VeriDIA",
    category: "Health Tech",
    description:
      "An AI-powered app that turns confusing lab reports into plain English and dietary plans grounded in Nigerian food.",
    tags: ["Health Tech", "AI", "Web App"],
    needs: ["ai"],
    url: "https://getveridia.app/",
    displayDomain: "getveridia.app",
    icon: HeartPulse,
    image: screenshot("veridia"),
    imagePosition: "object-top",
  },
  {
    id: "soteria-eye-clinic",
    title: "Soteria Eye Clinic",
    category: "Healthcare",
    description:
      "An eye clinic's home online: services, branches and appointment booking, with a direct line to its eyewear brand, M & H.",
    tags: ["Healthcare", "Eye Care", "Appointments"],
    needs: ["booking"],
    displayDomain: "Soteria Eye Clinic",
    icon: Eye,
    image: screenshot("soteria"),
  },
];

export const portfolioCategories = [
  "All",
  ...Array.from(new Set(portfolioProjects.map((p) => p.category))),
];

/**
 * True while a project only has a platform address (lovable.app, vercel.app),
 * not its own domain. Those sit at the very bottom of Our Work until a real
 * domain is confirmed; set `url` to the real one and they move up by themselves.
 */
export const onPlatformDomain = (p: PortfolioProject): boolean => {
  if (!p.url) return false;
  try {
    return /\.(lovable\.app|vercel\.app)$/.test(new URL(p.url).hostname);
  } catch {
    return false;
  }
};

const rank = (p: PortfolioProject) => (p.story ? 2 : 0) + (p.image ? 1 : 0);

/**
 * Order for a chosen need: builds where it is the primary need first, then
 * those that only touch it, then stronger case studies, then list order.
 * "All" keeps the curated list order, so the lead stays deliberate.
 */
export function forNeed(projects: PortfolioProject[], need: Need | "all"): PortfolioProject[] {
  if (need === "all") return projects;
  return projects
    .map((p, i) => ({ p, i, at: p.needs?.indexOf(need) ?? -1 }))
    .filter((x) => x.at >= 0)
    .sort((a, b) => a.at - b.at || rank(b.p) - rank(a.p) || a.i - b.i)
    .map((x) => x.p);
}

/**
 * One flagship per need, in the order of NEEDS, then the strongest of the
 * rest. The homepage strip uses this so its first screens show the range of
 * what DCH builds, not the first eight things in the file.
 */
export function showcaseOrder(projects: PortfolioProject[], limit = 8): PortfolioProject[] {
  const picked: PortfolioProject[] = [];
  for (const n of NEEDS) {
    const best = projects
      .filter((p) => p.image && p.needs?.[0] === n.id && !picked.includes(p))
      .sort((a, b) => rank(b) - rank(a))[0];
    if (best) picked.push(best);
  }
  const rest = projects.filter((p) => p.image && !picked.includes(p)).sort((a, b) => rank(b) - rank(a));
  return [...picked, ...rest].slice(0, limit);
}
