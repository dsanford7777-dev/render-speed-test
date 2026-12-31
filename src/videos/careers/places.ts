export type V3 = [number, number, number];
export const PLACES = ["kitchen", "home", "grad", "campus", "bridge", "site", "pipes", "garage", "plant", "studio", "office", "vote"] as const;
export type Place = (typeof PLACES)[number];
