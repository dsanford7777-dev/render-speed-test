// Sacagawea: the pages on the wall board and the headstone's face.
// Every page keeps what matters inside x 250..1050 and y 150..620 of its 1300 x 880 sheet: in a 9:16 frame the camera
// holds only the middle 1.6 m of the 2.6 m board, an overlay sits on the top band, and the captions cover the bottom.
import { ctex } from "../bridge/paint";
import { fitText, oldPaper } from "./dpaint";
export type PageKind = "journal" | "list" | "list0" | "burial" | "map2" | "map3";
const SERIF = "Georgia, 'DejaVu Serif', serif";
import { PG, MX, MY } from "./pages";
export { onPage, PG } from "./pages";
export const page = (kind: PageKind) => ctex("sgPage3_" + kind, 1300, 880, (g, r) => {
  const w = 1300, h = 880; oldPaper(g, r, w, h, "#efe2c2");
  const hand = (s: string, x: number, y: number, size: number, col = "#1e1a22", weight = "400") => { g.font = `italic ${weight} ${size}px ${SERIF}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = col; g.fillText(s, x, y); };
  const rule = (y: number, x0 = 345, x1 = 955, a = 0.45) => { g.fillStyle = `rgba(58,42,26,${a})`; g.fillRect(x0, y, x1 - x0, 2); };
  if (kind === "journal") {
    // John Luttig's journal, Fort Manuel (the entry as he wrote it, shortened; the slur he used for a Shoshone woman is left out)
    fitText(g, "FORT MANUEL · JOURNAL", 650, 190, 34, 600, "#4a3a2a", undefined, "900"); rule(220);
    hand("Sunday, 20th December 1812", 650, 262, 33, "#3a2a1a", "700");
    hand("this Evening the Wife", 650, 322, 40); hand("of Charbonneau", 650, 372, 40); rule(400, 380, 920, 0.3);
    hand("died of a putrid fever.", 650, 436, 37); rule(462, 380, 920, 0.3);
    hand("she was a good and the best", 650, 498, 35); hand("Woman in the fort, aged abt 25", 650, 546, 35); rule(572, 380, 920, 0.3);
    hand("she left a fine infant girl.", 650, 606, 33);
  } else if (kind === "list" || kind === "list0") {
    // William Clark's cash book, 1825-28: the men (and one woman) of the expedition and what became of them
    fitText(g, "CAPT. CLARK'S LIST · 1825–28", 650, 190, 32, 600, "#4a3a2a", undefined, "900"); rule(220);
    const rows: [string, string][] = [["Capt. Lewis", "Dead"], ["Tous. Charbono", "Mand."], ["Se car ja we au", kind === "list0" ? "" : "Dead"]];
    rows.forEach(([n, v], i) => { const y = 290 + i * 90, big = i === 2; g.font = `italic ${big ? 700 : 400} ${big ? 46 : 38}px ${SERIF}`; g.textAlign = "left"; g.textBaseline = "middle"; g.fillStyle = "#1e1a22"; g.fillText(n, 360, y);
      g.textAlign = "right"; g.fillStyle = big ? "#b0201c" : "#1e1a22"; g.fillText(v, 930, y); rule(y + 34, 360, 940, 0.35); });
    if (kind === "list") { g.strokeStyle = "#b0201c"; g.lineWidth = 6; g.beginPath(); g.ellipse(868, 470, 84, 40, -0.04, 0, 6.3); g.stroke(); }
  } else if (kind === "burial") {
    // the mission's burial book, April 1884, in Rev. John Roberts's hand
    fitText(g, "BURIALS · SHOSHONE AGENCY", 650, 190, 32, 600, "#4a3a2a", undefined, "900"); rule(220);
    const rows: [string, string][] = [["Date", "April 9, 1884"], ["Name", "Bazil's Mother"], ["Age", "100"], ["Cause", "Old age"], ["Clergyman", "J. Roberts"]];
    rows.forEach(([k, v], i) => { const y = 272 + i * 68, big = i === 1 || i === 2; g.font = `400 26px ${SERIF}`; g.textAlign = "left"; g.textBaseline = "middle"; g.fillStyle = "#5a4a3a"; g.fillText(k, 360, y);
      g.font = `italic ${big ? 700 : 400} ${big ? 44 : 36}px ${SERIF}`; g.fillStyle = "#1e1a22"; g.fillText(v, 540, y); rule(y + 30, 360, 940, 0.35); });
  } else {
    // the northern plains: where each account ends
    const poly = (pts: [number, number][], fill: string) => { g.beginPath(); pts.forEach(([lo, la], k) => (k ? g.lineTo(MX(lo), MY(la)) : g.moveTo(MX(lo), MY(la)))); g.closePath(); g.fillStyle = fill; g.fill(); g.strokeStyle = "#3a2a1a"; g.lineWidth = 5; g.lineJoin = "round"; g.stroke(); };
    poly([[116.05, 49], [104.05, 49], [104.05, 45], [111.05, 45], [111.05, 44.5], [112.8, 44.5], [113.9, 45.6], [114.5, 46.6], [115.7, 47.6]], "#d8c890");                       // Montana
    poly([[111.05, 45], [104.05, 45], [104.05, 41], [111.05, 41]], "#c2d0a0");                                                                                              // Wyoming
    poly([[104.05, 49], [97.2, 49], [96.6, 45.94], [104.05, 45.94]], "#dcc0a0");                                                                                             // North Dakota
    poly([[104.05, 45.94], [96.6, 45.94], [96.45, 43.5], [96.6, 42.5], [98.5, 43.0], [104.05, 43.0]], "#c8d4c0");                                                            // South Dakota
    // the Missouri
    g.strokeStyle = "#3a6a9a"; g.lineWidth = 7; g.lineCap = "round"; g.beginPath(); ([[111.4, 47.5], [108.2, 47.7], [105.64, 48.06], [104.0, 48.0], [102.4, 47.9], [101.3, 47.3], [100.75, 46.7], [100.5, 45.9], [100.4, 44.5], [99.4, 43.9], [98.4, 43.0], [97.3, 42.85]] as [number, number][]).forEach(([lo, la], k) => (k ? g.lineTo(MX(lo), MY(la)) : g.moveTo(MX(lo), MY(la)))); g.stroke();
    const name = (s: string, lo: number, la: number, size = 26) => fitText(g, s, MX(lo), MY(la), size, 300, "rgba(58,42,26,0.6)", undefined, "900");
    name("MONTANA", 110.6, 46.4, 22); name("WYOMING", 106.6, 41.7, 22); name("N. DAKOTA", 100.3, 48.3, 18); name("S. DAKOTA", 100.2, 43.6, 18);
    const pin = ([x, y]: [number, number], col: string, label: string, dx: number, dy: number) => { g.fillStyle = "#1e1a22"; g.beginPath(); g.arc(x, y, 17, 0, 6.3); g.fill(); g.fillStyle = col; g.beginPath(); g.arc(x, y, 10, 0, 6.3); g.fill();
      g.font = `900 40px ${SERIF}`; g.textAlign = "center"; g.textBaseline = "middle"; g.lineWidth = 9; g.strokeStyle = "#efe2c2"; g.strokeText(label, x + dx, y + dy); g.fillStyle = col; g.fillText(label, x + dx, y + dy); };
    // the straight line between the two graves
    g.setLineDash([14, 10]); g.strokeStyle = "#1e1a22"; g.lineWidth = 4; g.beginPath(); g.moveTo(...PG.manuel); g.lineTo(...PG.washakie); g.stroke(); g.setLineDash([]);
    pin(PG.manuel, "#b0201c", "1812", 62, 30); pin(PG.washakie, "#1f5a9a", "1884", -62, 26);
    if (kind === "map3") pin(PG.wolf, "#2f8a4a", "1869", 70, 30);
  }
  g.strokeStyle = "#5a4630"; g.lineWidth = 12; g.strokeRect(10, 10, w - 20, h - 20);
});
/** the granite headstone's face (the 1963 stone at Fort Washakie; its real wording) */
export const headTex = () => ctex("sgHead", 710, 1000, (g, r) => {
  g.fillStyle = "#7a5650"; g.fillRect(0, 0, 710, 1000);
  for (let i = 0; i < 5200; i++) { g.fillStyle = r() > 0.5 ? "rgba(40,24,22,0.22)" : "rgba(230,200,190,0.2)"; const s = 1 + r() * 3; g.fillRect(r() * 710, r() * 1000, s, s); }
  const line = (s: string, y: number, size: number, weight = "700") => { g.font = `${weight} ${size}px ${SERIF}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "rgba(30,16,14,0.55)"; g.fillText(s, 357, y + 3); g.fillStyle = "#f4e8dc"; g.fillText(s, 355, y); };
  line("SACAJAWEA", 130, 96, "900"); g.fillStyle = "#f4e8dc"; g.fillRect(150, 196, 410, 5);
  line("DIED APRIL 9, 1884", 268, 58, "900");
  line("A GUIDE WITH THE", 380, 40); line("LEWIS AND CLARK", 432, 40); line("EXPEDITION", 484, 40); line("1805 – 1806", 536, 40);
  line("IDENTIFIED, 1907 BY", 650, 36); line("REV. J. ROBERTS", 698, 36); line("WHO OFFICIATED AT", 746, 36); line("HER BURIAL", 794, 36);
});
