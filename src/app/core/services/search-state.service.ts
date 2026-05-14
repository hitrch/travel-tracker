import { Injectable, signal } from '@angular/core';
import { Place } from '../models/place.model';

@Injectable({ providedIn: 'root' })
export class SearchStateService {
  results = signal<Place[]>([]);
  hasSearched = signal(false);
  keyword = signal('');
  city = signal('');
}