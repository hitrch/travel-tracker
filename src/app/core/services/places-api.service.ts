import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, of } from 'rxjs';
import { catchError, map, tap } from 'rxjs/operators';
import { Place, PlaceDetail, SearchLocation } from '../models/place.model';
import { CacheService } from './cache.service';
import { forkJoin } from 'rxjs';

// --- Wikipedia API response shapes (internal) ---

interface WikiSearchItem {
  pageid: number;
  title: string;
  snippet: string;
}

interface WikiSearchResponse {
  query: { search: WikiSearchItem[] };
}

interface WikiGeoItem {
  pageid: number;
  title: string;
  lat: number;
  lon: number;
  dist: number;
}

interface WikiGeoResponse {
  query: { geosearch: WikiGeoItem[] };
}

interface WikiSummary {
  pageid: number;
  title: string;
  extract: string;
  description?: string;
  thumbnail?: { source: string };
  content_urls?: { desktop: { page: string } };
  coordinates?: { lat: number; lon: number };
}

interface WikiMediaItem {
  type: string;
  showInGallery?: boolean;
  thumbnail?: { source: string };
  original?: { source: string };
  srcset?: { src: string; scale: string }[];
}

interface WikiMediaList {
  items: WikiMediaItem[];
}

// ------------------------------------------------

const WIKI_ACTION_URL = 'https://en.wikipedia.org/w/api.php';
const WIKI_REST_URL = 'https://en.wikipedia.org/api/rest_v1';

@Injectable({ providedIn: 'root' })
export class PlacesApiService {
  private http = inject(HttpClient);
  private cache = inject(CacheService);

  search(keyword: string, location: SearchLocation): Observable<Place[]> {
    const cacheKey = this.buildCacheKey(keyword, location);
    const cached = this.cache.get<Place[]>(cacheKey);
    if (cached) return of(cached);

    const source$ =
      'coords' in location
        ? this.geoSearch(keyword, location.coords)
        : this.textSearch(keyword, location.city);

    return source$.pipe(tap(results => this.cache.set(cacheKey, results)));
  }

  getDetail(title: string): Observable<PlaceDetail> {
    const encoded = encodeURIComponent(title.replace(/ /g, '_'));

    return forkJoin({
      summary: this.http.get<WikiSummary>(`${WIKI_REST_URL}/page/summary/${encoded}`),
      media: this.http
        .get<WikiMediaList>(`${WIKI_REST_URL}/page/media-list/${encoded}`)
        .pipe(catchError(() => of({ items: [] as WikiMediaItem[] }))),
    }).pipe(map(({ summary, media }) => this.toPlaceDetail(summary, media)));
  }

  private textSearch(keyword: string, city: string): Observable<Place[]> {
    return this.http
      .get<WikiSearchResponse>(WIKI_ACTION_URL, {
        params: {
          action: 'query',
          list: 'search',
          srsearch: `${keyword} ${city}`.trim(),
          srlimit: '20',
          format: 'json',
          origin: '*',
        },
      })
      .pipe(
        map(res => {
          const kw = keyword.toLowerCase();
          return res.query.search
            .filter(item => item.title.toLowerCase().includes(kw))
            .map(item => ({
              id: String(item.pageid),
              title: item.title,
              description: item.snippet.replace(/<[^>]*>/g, ''),
            }));
        }),
      );
  }

  private geoSearch(keyword: string, coords: { lat: number; lon: number }): Observable<Place[]> {
    return this.http
      .get<WikiGeoResponse>(WIKI_ACTION_URL, {
        params: {
          action: 'query',
          list: 'geosearch',
          gscoord: `${coords.lat}|${coords.lon}`,
          gsradius: '10000',
          gslimit: '20',
          format: 'json',
          origin: '*',
        },
      })
      .pipe(
        map(res => {
          const results = res.query.geosearch.map(item => ({
            id: String(item.pageid),
            title: item.title,
            lat: item.lat,
            lon: item.lon,
            dist: item.dist,
          }));
          if (!keyword) return results;
          const kw = keyword.toLowerCase();
          return results.filter(p => p.title.toLowerCase().includes(kw));
        }),
      );
  }

  private toPlaceDetail(summary: WikiSummary, media: WikiMediaList): PlaceDetail {
    const images = media.items
      .filter(i => i.type === 'image' && i.showInGallery)
      .map(i => {
        const src = i.thumbnail?.source ?? i.srcset?.[0]?.src;
        if (!src) return null;
        return src.startsWith('//') ? `https:${src}` : src;
      })
      .filter((s): s is string => !!s)
      .slice(0, 9);

    return {
      id: String(summary.pageid),
      title: summary.title,
      description: summary.description,
      extract: summary.extract,
      thumbnail: summary.thumbnail?.source,
      images,
      wikiUrl: summary.content_urls?.desktop?.page,
      lat: summary.coordinates?.lat,
      lon: summary.coordinates?.lon,
    };
  }

  private buildCacheKey(keyword: string, location: SearchLocation): string {
    const loc =
      'coords' in location
        ? `${location.coords.lat},${location.coords.lon}`
        : `near:${location.city}`;
    return `${keyword}__${loc}`;
  }
}