import data from "./photos.json";

export type Photo = { src: string; width: number; height: number; caption: string; by?: string; url?: string; focus?: string };

/** A home's photos in display order. Empty until some are added with `npm run photos`. */
export const photosFor = (slug: string): Photo[] => (data as Record<string, Photo[] | undefined>)[slug] ?? [];
