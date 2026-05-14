import { Injectable, computed, effect, signal } from '@angular/core';
import { Place } from '../models/place.model';

const STORAGE_KEY = 'travel-tracker-wishlist';

@Injectable({ providedIn: 'root' })
export class WishlistService {
  wishlist = signal<Place[]>(this.loadFromStorage());
  count = computed(() => this.wishlist().length);

  constructor() {
    effect(() => {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.wishlist()));
    });
  }

  add(place: Place): void {
    this.wishlist.update(list => [...list, place]);
  }

  remove(id: string): void {
    this.wishlist.update(list => list.filter(p => p.id !== id));
  }

  isInWishlist(id: string): boolean {
    return this.wishlist().some(p => p.id === id);
  }

  private loadFromStorage(): Place[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? (JSON.parse(raw) as Place[]) : [];
    } catch {
      return [];
    }
  }
}
