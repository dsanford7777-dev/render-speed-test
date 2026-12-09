// "Brought to you by" sponsor spots for AIRunsEverything main episodes (Daniel, Dec 9 2026). All three are Daniel's
// own businesses (self-promotion, not paid sponsors), so the card carries a small "from the creator of this channel"
// line. Logos were copied from his own sites (axonlearningco.com, fourpinesdigital.com). How to add a spot to an
// episode: PRODUCTION.md, "Sponsor spots". The QR codes are made by scripts/sponsor_qr.py from `qrUrl` below.
// Voice lines: one Aaron Gerard take per sponsor, made once and reused (public/sponsors/<id>/line.mp3); `frames` is the
// spot's length, set from that take (line length + 0.7 s, rounded up). Change a `say` only together with a new take.
export type SponsorId = "axon" | "healthcareready" | "fourpines";

export type Sponsor = {
  id: SponsorId;
  name: string;          // display name
  say: string;           // the narrated line (what the voice reads)
  tagline: string;       // shown under the logo
  url: string[];         // the address as shown on the card, one entry per line
  qrUrl: string;         // where the QR code goes (scripts/sponsor_qr.py)
  link: string;          // the plain link for descriptions and the pinned comment
  logo: string;          // staticFile path
  logoW: number;         // logo box on the card, px (portrait 1080 wide)
  logoH: number;
  nameUnderLogo: boolean; // true when the logo itself has no name in it
  accent: string;        // brand colour: strip at the top of the card
  frames: number;        // spot length, frames at 30 fps
};

const UTM = "?utm_source=youtube";

export const SPONSORS: Record<SponsorId, Sponsor> = {
  axon: {
    id: "axon",
    name: "Axon Learning Co",
    say: "This episode is brought to you by Axon Learning Company. Exam prep apps for healthcare and EMS.",
    tagline: "Exam prep apps for healthcare and EMS",
    url: ["axonlearningco.com"],
    qrUrl: "https://axonlearningco.com/" + UTM,
    link: "https://axonlearningco.com",
    logo: "sponsors/axon/logo.svg",
    logoW: 760, logoH: 196,
    nameUnderLogo: false,
    accent: "#1E8A80",
    frames: 150,
  },
  healthcareready: {
    id: "healthcareready",
    name: "Healthcare Ready",
    say: "This episode is brought to you by Healthcare Ready. Using AI to help train tomorrow's healthcare providers.",
    tagline: "Exam prep for nursing, NP, PA, CRNA and pharmacy, with an AI tutor",
    url: ["axonlearningco.com", "/healthcareready"],
    qrUrl: "https://axonlearningco.com/healthcareready" + UTM,
    link: "https://axonlearningco.com/healthcareready",
    logo: "sponsors/healthcareready/logo.png",
    logoW: 230, logoH: 230,
    nameUnderLogo: true,
    accent: "#1d4fb8",
    frames: 150,
  },
  fourpines: {
    id: "fourpines",
    name: "Four Pines Digital",
    say: "This episode is brought to you by Four Pines Digital. See a free demo of your new website first.",
    tagline: "Websites for local businesses.\nSee a free demo first.",
    url: ["fourpinesdigital.com"],
    qrUrl: "https://fourpinesdigital.com/" + UTM,
    link: "https://fourpinesdigital.com",
    logo: "sponsors/fourpines/logo.png",
    logoW: 470, logoH: 344,
    nameUnderLogo: false,
    accent: "#2f6b3a",
    frames: 150,
  },
};

/** Rotation: each new main episode takes the next sponsor (Daniel's order, Dec 9 2026). The log of who went where is
 *  in PRODUCTION.md ("Sponsor spots"). */
export const ROTATION: SponsorId[] = ["axon", "healthcareready", "fourpines"];

/** Description and pinned-comment text (links aren't clickable on Shorts, but the address still shows). */
export const sponsorText = (id: SponsorId) =>
  `This episode is brought to you by ${SPONSORS[id].name}, a company from the creator of this channel: ${SPONSORS[id].link}`;
