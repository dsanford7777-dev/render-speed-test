// "Brought to you by" sponsor spots for AIRunsEverything main episodes (Daniel, Dec 9 2026). All three are Daniel's
// own businesses (self-promotion, not paid sponsors). Nothing in the video, description or comment says who owns them
// (Daniel's friend, Dec 9 2026: keep the channel and the businesses apart, and don't make it read like a pitch). Logos were copied from his own sites (axonlearningco.com, fourpinesdigital.com). How to add a spot to an
// episode: PRODUCTION.md, "Sponsor spots". The QR codes are made by scripts/sponsor_qr.py from `qrUrl` below.
// Dec 10 (Daniel): the line must flow on from the narration, no break and no dead pause: "Before we reveal the
// results, this video is brought to you by <name>, <slogan>." (new takes: public/sponsors/<id>/line.mp3; the Dec 9
// takes are kept as line-dec9.mp3).
// Dec 9 voice lines (superseded): one Aaron Gerard take per sponsor (eleven_v4), made Dec 9 2026 and reused for every episode
// (public/sponsors/<id>/line-full.mp3, raw takes: Axon 6.4 s, Healthcare Ready 6.8 s, Four Pines 6.4 s). Since the rework
// the spot uses only the first sentence, "This episode is brought to you by <name>." (line.mp3, cut from the same take
// at its first pause: Axon 3.10 s, Healthcare Ready 2.84 s, Four Pines 3.00 s). scripts/sponsor_mix.py speeds a line up
// to the episode's tempo and prints the spot's length. Change a `say` only together with a new take.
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
  /** the line's words, [word, start s, end s] on the take after sponsor_mix.py's trimming at tempo 1 (written by
   *  scripts/sponsor_words.py); the spot's captions. Missing = no captions during the spot. */
  words?: [string, number, number][];
};

/** frames between the spot's first frame and the line's first word (scripts/sponsor_mix.py LEAD: keep them equal) */
export const LINE_LEAD = 3;

const UTM = "?utm_source=youtube";

export const SPONSORS: Record<SponsorId, Sponsor> = {
  axon: {
    id: "axon",
    name: "Axon Learning Co",
    say: "Before we reveal the results, this video is brought to you by Axon Learning, where exam prep for healthcare and EMS gets simple.",
    tagline: "Exam prep apps for healthcare and EMS",
    url: ["axonlearningco.com"],
    qrUrl: "https://axonlearningco.com/" + UTM,
    link: "https://axonlearningco.com",
    logo: "sponsors/axon/logo.svg",
    logoW: 760, logoH: 196,
    nameUnderLogo: false,
    accent: "#1E8A80",
  },
  healthcareready: {
    id: "healthcareready",
    name: "Healthcare Ready",
    say: "Before we reveal the results, this video is brought to you by Healthcare Ready, an AI tutor for nursing, NP, PA and pharmacy exams.",
    tagline: "Exam prep for nursing, NP, PA,\nCRNA and pharmacy",
    url: ["axonlearningco.com", "/healthcareready"],
    qrUrl: "https://axonlearningco.com/healthcareready" + UTM,
    link: "https://axonlearningco.com/healthcareready",
    logo: "sponsors/healthcareready/logo.png",
    logoW: 230, logoH: 230,
    nameUnderLogo: true,
    accent: "#1d4fb8",
  },
  fourpines: {
    id: "fourpines",
    name: "Four Pines Digital",
    say: "Before we reveal the results, this video is brought to you by Four Pines Digital, where local businesses see a free demo of their new website first.",
    tagline: "Websites for local businesses.\nSee a free demo first.",
    url: ["fourpinesdigital.com"],
    qrUrl: "https://fourpinesdigital.com/" + UTM,
    link: "https://fourpinesdigital.com",
    logo: "sponsors/fourpines/logo.png",
    logoW: 470, logoH: 344,
    nameUnderLogo: false,
    accent: "#2f6b3a",
  },
};

/** Rotation: each new main episode takes the next sponsor (Daniel's order, Dec 9 2026). The log of who went where is
 *  in PRODUCTION.md ("Sponsor spots"). */
export const ROTATION: SponsorId[] = ["axon", "healthcareready", "fourpines"];

/** Description and pinned-comment text (links aren't clickable on Shorts, but the address still shows). */
export const sponsorText = (id: SponsorId) =>
  `This episode is brought to you by ${SPONSORS[id].name}: ${SPONSORS[id].link}`;
