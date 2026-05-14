import { Injectable } from '@angular/core';

interface CacheEntry {
  data: unknown;
  timestamp: number;
}

const TTL_MS = 10 * 60 * 1000;

@Injectable({ providedIn: 'root' })
export class CacheService {
  private store = new Map<string, CacheEntry>();

  get<T>(key: string): T | null {
    const entry = this.store.get(key);
    if (!entry) return null;
    if (Date.now() - entry.timestamp > TTL_MS) {
      this.store.delete(key);
      return null;
    }
    return entry.data as T;
  }

  set(key: string, data: unknown): void {
    this.store.set(key, { data, timestamp: Date.now() });
  }
}