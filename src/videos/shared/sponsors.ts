// "Brought to you by" sponsor spots for AIRunsEverything main episodes (Daniel, Dec 9 2026). All three are Daniel's
// own businesses (self-promotion, not paid sponsors). Nothing in the video, description or comment says who owns them
// (Daniel's friend, Dec 9 2026: keep the channel and the businesses apart, and don't make it read like a pitch). Logos were copied from his own sites (axonlearningco.com, fourpinesdigital.com). How to add a spot to an
// episode: PRODUCTION.md, "Sponsor spots". The QR codes are made by scripts/sponsor_qr.py from `qrUrl` below.
// Dec 10 (Daniel): the line must flow on from the narration, no break and no dead pause: "Before we reveal the
// results, this video is brought to you by <name>, <slogan>." (new takes: public/sponsors/<id>/line.mp3; the Dec 9
// takes are kept as line-dec9.mp3). Dec 10 takes (Aaron Gerard, eleven_v4, one each, 204.5 credits): Axon flow
// KGzyoJvqxWKZRtHNIAHO (8.2 s), Healthcare Ready 1WxXdnMj1jUmU4Llyiyj (9.4 s; read from "N-P, P-A"), Four Pines
// cFfVlE4eGem9X5b2fiq9 (8.9 s). `words` are ElevenLabs' own word timings for each take, less the leading silence
// sponsor_mix.py trims (its pauses are all under 0.3 s, so nothing else moves).
// Dec 9 voice lines (superseded): one Aaron Gerard take per sponsor (eleven_v4), made Dec 9 2026 and reused for every episode
// (public/sponsors/<id>/line-full.mp3, raw takes: Axon 6.4 s, Healthcare Ready 6.8 s, Four Pines 6.4 s). Since the rework
// the spot uses only the first sentence, "This episode is brought to you by <name>." (line.mp3, cut from the same take
// at its first pause: Axon 3.10 s, Healthcare Ready 2.84 s, Four Pines 3.00 s). scripts/sponsor_mix.py speeds a line up
// to the episode's tempo and prints the spot's length. Change a `say` only together with a new take.
// Dec 18 2026 (Daniel): "Where it says local businesses just say businesses", for all future videos; videos already
// made keep the old line. New Four Pines take: Aaron Gerard, eleven_v4, flow VpCHLPNTUUSA1rH2ytWs, 71 credits, 8.6 s;
// `words` from ElevenLabs Scribe on that take. The Dec 10 take with "local" is line-dec10-local.mp3 and lives on as
// `fourpinesDec10`, used only by episodes mixed with it (Dream, BracketLong), so a re-render of those still matches
// their audio. New episodes use "fourpines".
export type SponsorId = "axon" | "healthcareready" | "fourpines" | "fourpinesDec10";

export type Sponsor = {
  id: SponsorId;
  name: string;          // display name
  say: string;           // the narrated line (what the voice reads)
  tagline: string;       // shown under the logo
  url: string[];         // the address as shown on the card, one entry per line
  qrUrl: string;         // where the QR code goes (scripts/sponsor_qr.py)
  link: string;          // the plain link; descriptions and posts use sponsorLink(id, platform) (YouTube gets the /yt page)
  logo: string;          // staticFile path
  logoW: number;         // logo box on the card, px (portrait 1080 wide)
  logoH: number;
  nameUnderLogo: boolean; // true when the logo itself has no name in it
  accent: string;        // brand colour: strip at the top of the card
  /** the line's words, [word, start s, end s] on the take after sponsor_mix.py's trimming at tempo 1 (written by
   *  scripts/sponsor_words.py); the spot's captions. Missing = no captions during the spot. */
  words?: [string, number, number][];
  /** QR image (staticFile path); default sponsors/<id>/qr.png */
  qr?: string;
};

/** frames between the spot's first frame and the line's first word (scripts/sponsor_mix.py LEAD: keep them equal) */
export const LINE_LEAD = 3;

const UTM = "?utm_source=youtube";

export const SPONSORS: Record<SponsorId, Sponsor> = {
  axon: {
    id: "axon",
    name: "Axon Learning Co",
    say: "Before we reveal the results, this video is brought to you by Axon Learning, where exam prep for healthcare and EMS gets simple.",
    words: [["Before", 0, 0.36], ["we", 0.44, 0.52], ["reveal", 0.6, 0.92], ["the", 0.96, 1.0], ["results,", 1.28, 1.8], ["this", 1.88, 2.04], ["video", 2.24, 2.44], ["is", 2.52, 2.6], ["brought", 2.68, 2.84], ["to", 2.92, 3.0], ["you", 3.08, 3.16], ["by", 3.28, 3.4], ["Axon", 3.48, 3.88], ["Learning,", 3.96, 4.6], ["where", 4.68, 4.76], ["exam", 4.96, 5.16], ["prep", 5.24, 5.4], ["for", 5.48, 5.64], ["healthcare", 5.8, 6.2], ["and", 6.28, 6.44], ["EMS", 6.52, 7.08], ["gets", 7.16, 7.4], ["simple.", 7.48, 8.2]],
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
    words: [["Before", 0, 0.35], ["we", 0.43, 0.51], ["reveal", 0.59, 0.91], ["the", 0.95, 0.99], ["results,", 1.31, 1.87], ["this", 1.95, 2.03], ["video", 2.11, 2.43], ["is", 2.51, 2.67], ["brought", 2.71, 2.91], ["to", 2.95, 2.99], ["you", 3.07, 3.15], ["by", 3.23, 3.31], ["Healthcare", 3.47, 3.87], ["Ready,", 4.03, 4.59], ["an", 4.71, 4.83], ["AI", 4.91, 5.15], ["tutor", 5.23, 5.55], ["for", 5.63, 5.71], ["nursing,", 5.79, 6.51], ["NP,", 6.59, 7.19], ["PA", 7.31, 7.71], ["and", 7.87, 7.95], ["pharmacy", 8.03, 8.43], ["exams.", 8.51, 9.39]],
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
    say: "Before we reveal the results, this video is brought to you by Four Pines Digital, where businesses see a free demo of their new website first.",
    words: [["Before", 0, 0.4], ["we", 0.48, 0.56], ["reveal", 0.64, 0.96], ["the", 1.0, 1.04], ["results,", 1.36, 1.92], ["this", 2.0, 2.16], ["video", 2.24, 2.56], ["is", 2.64, 2.72], ["brought", 2.8, 3.04], ["to", 3.08, 3.12], ["you", 3.2, 3.28], ["by", 3.36, 3.52], ["Four", 3.6, 3.76], ["Pines", 3.84, 4.16], ["Digital,", 4.24, 4.88], ["where", 4.96, 5.04], ["businesses", 5.12, 5.68], ["see", 5.76, 5.84], ["a", 5.92, 6.0], ["free", 6.08, 6.32], ["demo", 6.48, 6.64], ["of", 6.72, 6.8], ["their", 6.92, 7.04], ["new", 7.12, 7.2], ["website", 7.52, 7.84], ["first.", 8.08, 8.64]],
    tagline: "Websites for businesses.\nSee a free demo first.",
    url: ["fourpinesdigital.com"],
    qrUrl: "https://fourpinesdigital.com/" + UTM,
    link: "https://fourpinesdigital.com",
    logo: "sponsors/fourpines/logo.png",
    logoW: 470, logoH: 344,
    nameUnderLogo: false,
    accent: "#2f6b3a",
  },
  fourpinesDec10: {
    id: "fourpinesDec10",
    name: "Four Pines Digital",
    say: "Before we reveal the results, this video is brought to you by Four Pines Digital, where local businesses see a free demo of their new website first.",
    words: [["Before", 0, 0.34], ["we", 0.42, 0.5], ["reveal", 0.58, 0.9], ["the", 0.94, 0.98], ["results,", 1.3, 1.86], ["this", 1.94, 2.1], ["video", 2.18, 2.5], ["is", 2.58, 2.66], ["brought", 2.7, 2.9], ["to", 2.94, 2.98], ["you", 3.06, 3.14], ["by", 3.22, 3.46], ["Four", 3.54, 3.62], ["Pines", 3.78, 4.1], ["Digital,", 4.18, 4.82], ["where", 4.9, 4.98], ["local", 5.14, 5.3], ["businesses", 5.38, 5.94], ["see", 6.02, 6.1], ["a", 6.18, 6.26], ["free", 6.34, 6.58], ["demo", 6.74, 6.9], ["of", 6.98, 7.06], ["their", 7.18, 7.3], ["new", 7.38, 7.46], ["website", 7.78, 8.1], ["first.", 8.18, 8.9]],
    tagline: "Websites for local businesses.\nSee a free demo first.",
    url: ["fourpinesdigital.com"],
    qrUrl: "https://fourpinesdigital.com/" + UTM,
    link: "https://fourpinesdigital.com",
    logo: "sponsors/fourpines/logo.png",
    logoW: 470, logoH: 344,
    qr: "sponsors/fourpines/qr.png",
    nameUnderLogo: false,
    accent: "#2f6b3a",
  },
};

/** Rotation: each new main episode takes the next sponsor (Daniel's order, Dec 9 2026). The log of who went where is
 *  in PRODUCTION.md ("Sponsor spots"). */
export const ROTATION: SponsorId[] = ["axon", "healthcareready", "fourpines"];

/** Link tracking (Daniel, Dec 17 2026): YouTube descriptions and comments use the /yt page (Axon Learning and
 *  Healthcare Ready: https://axonlearningco.com/yt, Four Pines: https://fourpinesdigital.com/yt) so YouTube clicks
 *  count separately. Facebook, Instagram and everywhere else use the normal link, untagged. The video itself shows
 *  and says the plain address. */
export type RefPlatform = "yt" | "fb" | "ig";
export const sponsorLink = (id: SponsorId, platform: RefPlatform) => {
  const l = SPONSORS[id].link;
  return platform === "yt" ? `${l.split("/").slice(0, 3).join("/")}/yt` : l;
};

/** Description and pinned-comment text (links aren't clickable on Shorts, but the address still shows). */
export const sponsorText = (id: SponsorId, platform: RefPlatform = "yt") =>
  `This episode is brought to you by ${SPONSORS[id].name}: ${sponsorLink(id, platform)}`;
