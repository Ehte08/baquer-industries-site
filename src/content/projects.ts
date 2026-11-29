/**
 * Per-project brand kit, pulled from each client site's actual repo/CSS —
 * the work overlay renders in the project's own voice.
 */
export interface ProjectTheme {
  /** Font stack for the oversized display name + stat value */
  displayFamily: string;
  displayWeight: number;
  displayStyle?: "italic";
  displayTransform?: "uppercase";
  /** letter-spacing for the display name (CSS value) */
  displayTracking?: string;
  /** Optional font for captions/tags (e.g. a tech mono) */
  captionFamily?: string;
  /** Optional font + style for the pitch copy */
  bodyFamily?: string;
  bodyStyle?: "italic";
  /** The site's primary accent color */
  accent: string;
  /** Neon text-glow on the display name (Project Blue's signature) */
  glow?: boolean;
}

export interface Project {
  slug: string;
  index: string;
  name: string;
  client: string;
  url: string;
  /** Cinematic one-liner under the name */
  pitch: string;
  /** The outcome stat rendered as a spec-cell */
  stat: { value: string; label: string };
  tags: string[];
  year: string;
  image: string;
  /** Portrait phone screenshot, served below the md breakpoint */
  imageMobile: string;
  theme: ProjectTheme;
}

export const projects: Project[] = [
  {
    slug: "coretherm",
    index: "01",
    name: "CoreTherm Aerial",
    client: "CoreTherm Aerial · Drone thermal inspection",
    url: "https://corethermaerial.com",
    pitch:
      "A full B2B web presence for a drone thermal-imaging company. Cinematic drone footage, a scroll-driven walkthrough of the method, and a case-study carousel built to sell inspections.",
    stat: { value: "90%", label: "asset size cut in optimization pass" },
    tags: ["Next.js", "Motion", "B2B"],
    year: "2026",
    image: "/work/coretherm.webp",
    imageMobile: "/work/coretherm-mobile.webp",
    // Barlow Condensed 700 uppercase + deep red, per coretherm-site
    theme: {
      displayFamily: "'Barlow Condensed', 'InterVariable', sans-serif",
      displayWeight: 700,
      displayTransform: "uppercase",
      displayTracking: "0.01em",
      accent: "#c8191a",
    },
  },
  {
    slug: "muneezy",
    index: "02",
    name: "Muneezy Auto Sales",
    client: "Independent dealership · Medford, NY",
    url: "https://muneezyautosales.com",
    pitch:
      "A dealership site the owner runs himself. Inventory through a Git-backed CMS, one-tap text-to-buy buttons, financing applications and vehicle SEO. He has not needed a developer since.",
    stat: { value: "0", label: "developer hours needed post-handoff" },
    tags: ["Astro", "TinaCMS", "SEO"],
    year: "2026",
    image: "/work/muneezy.webp",
    imageMobile: "/work/muneezy-mobile.webp",
    // Understated Inter + warm sand accent, per muneezy-auto-sales
    theme: {
      displayFamily: "'InterVariable', 'Inter', sans-serif",
      displayWeight: 600,
      accent: "#c8b89a",
    },
  },
  {
    slug: "project-blue",
    index: "03",
    name: "Project Blue",
    client: "Funding & networking platform for entrepreneurs",
    url: "https://projectblueadopters.com",
    pitch:
      "A single-purpose conversion page for a Web3 funding network. Viewport-locked hero, a live funding ticker, and every pixel aimed at one button.",
    stat: { value: "1", label: "call to action on the entire page" },
    tags: ["React", "Three.js", "Landing"],
    year: "2026",
    image: "/work/project-blue.webp",
    imageMobile: "/work/project-blue-mobile.webp",
    // Barlow uppercase wide-tracked, Share Tech Mono captions, neon cyan
    theme: {
      displayFamily: "'Barlow', 'InterVariable', sans-serif",
      displayWeight: 700,
      displayTransform: "uppercase",
      displayTracking: "0.12em",
      captionFamily: "'Share Tech Mono', monospace",
      accent: "#06b6d4",
      glow: true,
    },
  },
  {
    slug: "randi-reed",
    index: "04",
    name: "Randi Reed Foundation",
    client: "501(c)(3) nonprofit · Repeat client",
    url: "https://randi-reed-foundation.vercel.app",
    pitch:
      "A warm, photo-driven nonprofit site with live Stripe donations, gala registration and volunteer signup. Built for the same family behind CoreTherm, who came back for a second one.",
    stat: { value: "2×", label: "builds for the same family" },
    tags: ["Next.js", "Stripe", "Nonprofit"],
    year: "2026",
    image: "/work/randi-reed.webp",
    imageMobile: "/work/randi-reed-mobile.webp",
    // Spectral serif + warm khaki, per randi-reed-foundation
    theme: {
      displayFamily: "'Spectral', Georgia, serif",
      displayWeight: 600,
      accent: "#ab9c6d",
    },
  },
  {
    slug: "fleur-de-clark",
    index: "05",
    name: "Fleur de Clark",
    client: "Immersive 3D experience · Self-initiated",
    url: "https://3d-loveletter-clark.vercel.app",
    pitch:
      "An immersive WebGL experience. 34 physics-simulated forms in velvet-sheen materials, editorial type choreographed to the scroll, and a depth-parallax gallery, all tuned to run on a phone.",
    stat: { value: "34", label: "physics bodies, 60fps on mobile" },
    tags: ["R3F", "Physics", "GSAP"],
    year: "2026",
    image: "/work/clark.webp",
    imageMobile: "/work/clark-mobile.webp",
    // Raleway 800 scatter-letter display, Bodoni Moda italic for the poetic
    // copy, heart-magenta accent, per 3d-loveletter-clark
    theme: {
      displayFamily: "'Raleway', 'InterVariable', sans-serif",
      displayWeight: 800,
      displayTracking: "-0.04em",
      bodyFamily: "'Bodoni Moda', Georgia, serif",
      bodyStyle: "italic",
      accent: "#c040a0",
    },
  },
];

export interface Service {
  index: string;
  name: string;
  desc: string;
  features: string[];
  cta: string;
  recommended?: boolean;
  /**
   * Shown in the price slot. Leave it unset for tiers that are genuinely
   * scoped per project and the card falls back to "Custom".
   *
   * Naming a figure on the entry tier is deliberate: every studio site says
   * "Custom", so a visitor reads it as "thousands" and leaves. A real number
   * on the tier most people want tells them they can afford to ask.
   */
  price?: string;
  /**
   * The step-one answer this tier implies. Must match a choice value in
   * inquiry.ts: picking a card pre-answers the form's first question.
   */
  inquiryProject: string;
  /** Which schematic the card carries, so the three differ at a glance. */
  glyph: "site" | "app" | "ml";
}

export const services: Service[] = [
  {
    index: "01",
    name: "Websites & landing pages",
    desc: "Marketing sites, landing pages and storefronts that load fast and bring in work. Designed, built and launched on your own domain.",
    features: [
      "Custom design and build, never a template",
      "Conversion-first structure and copy support",
      "CMS handoff so you run it yourself",
    ],
    cta: "Get a custom quote",
    inquiryProject: "A website or landing page",
    glyph: "site",
    recommended: true,
  },
  {
    index: "02",
    name: "Web apps & custom software",
    desc: "Dashboards, portals, CMS-backed tools and payments. Software shaped around how your business actually runs.",
    features: [
      "Dashboards, portals & internal tools",
      "Payments and account flows",
      "Integrations shaped to how you operate",
    ],
    cta: "Scope your build",
    inquiryProject: "A web app or custom software",
    glyph: "app",
  },
  {
    index: "03",
    name: "ML & automation",
    desc: "Predictive models, computer vision and workflow automation that take real work off your plate.",
    features: [
      "Predictive models on your data",
      "Workflow automation that removes busywork",
      "A human reviews the output where it matters",
    ],
    cta: "Start a conversation",
    inquiryProject: "ML or automation",
    glyph: "ml",
  },
];

export const contact = {
  // TODO: add the LinkedIn URL
  email: "ehteshaambaquermd@gmail.com",
  github: "https://github.com/Ehte08",
  linkedin: "",
};
