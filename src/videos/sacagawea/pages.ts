// Sacagawea: where things sit on the wall-board pages (no three.js here, so scripts can read the shot list).
/** where a page point (px, py) falls on the board, as [dx, dy] metres from the board's centre (+x is screen left) */
export const onPage = (px: number, py: number, w = 2.6, h = 1.75): [number, number] => [(0.5 - px / 1300) * w, (0.5 - py / 880) * h];
/** page points the shots aim at */
export const PG = { wife: [650, 330] as [number, number], best: [650, 500] as [number, number], dead: [650, 470] as [number, number], bazil: [650, 372] as [number, number],
  manuel: [0, 0] as [number, number], washakie: [0, 0] as [number, number], wolf: [0, 0] as [number, number] };
// the map: Montana, Wyoming and the Dakotas (lon 116.2..96.4 W, lat 49..41 N) inside x 250..1050
export const MX = (lon: number) => 340 + (116.4 - lon) * 31;
export const MY = (lat: number) => 200 + (49 - lat) * 44;
PG.manuel = [MX(100.6), MY(45.87)]; PG.washakie = [MX(108.9), MY(43.0)]; PG.wolf = [MX(105.64), MY(48.09)];
