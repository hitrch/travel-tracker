export interface Place {
  id: string; // Wikipedia pageid
  title: string;
  description?: string;
  thumbnail?: string;
  lat?: number;
  lon?: number;
  dist?: number; // metres, geosearch only
}

export type SearchLocation = { coords: { lat: number; lon: number } } | { city: string };

export interface PlaceDetail extends Place {
  extract: string;
  images: string[];
  wikiUrl?: string;
}