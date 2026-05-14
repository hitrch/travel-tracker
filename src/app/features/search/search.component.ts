import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { PlacesApiService } from '../../core/services/places-api.service';
import { SearchStateService } from '../../core/services/search-state.service';
import { PlaceListComponent } from './place-list/place-list.component';

@Component({
  selector: 'app-search',
  imports: [ReactiveFormsModule, PlaceListComponent],
  templateUrl: './search.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SearchComponent {
  private api = inject(PlacesApiService);
  private state = inject(SearchStateService);

  form = new FormGroup({
    keyword: new FormControl(this.state.keyword(), { nonNullable: true, validators: [Validators.required] }),
    city: new FormControl(this.state.city(), { nonNullable: true }),
  });

  protected results = this.state.results;
  protected hasSearched = this.state.hasSearched;

  isLoading = signal(false);
  isGeoLoading = signal(false);
  error = signal<string | null>(null);
  coords = signal<{ lat: number; lon: number } | null>(null);

  onSubmit(): void {
    if (this.form.invalid) return;

    const { keyword, city } = this.form.getRawValue();
    const currentCoords = this.coords();
    const location = currentCoords
      ? { coords: currentCoords }
      : city.trim()
        ? { city: city.trim() }
        : null;

    if (!location) {
      this.error.set('Enter a city or use your location.');
      return;
    }

    this.isLoading.set(true);
    this.error.set(null);
    this.hasSearched.set(false);

    this.api.search(keyword.trim(), location).subscribe({
      next: places => {
        this.results.set(places);
        this.state.keyword.set(keyword.trim());
        this.state.city.set(city.trim());
        this.isLoading.set(false);
        this.hasSearched.set(true);
      },
      error: () => {
        this.error.set('Search failed. Please try again.');
        this.isLoading.set(false);
        this.hasSearched.set(true);
      },
    });
  }

  useGeolocation(): void {
    if (!navigator.geolocation) {
      this.error.set('Geolocation is not supported by your browser.');
      return;
    }
    this.isGeoLoading.set(true);
    this.error.set(null);
    navigator.geolocation.getCurrentPosition(
      pos => {
        this.coords.set({ lat: pos.coords.latitude, lon: pos.coords.longitude });
        this.form.controls.city.setValue('');
        this.isGeoLoading.set(false);
      },
      () => {
        this.error.set('Could not get your location. Enter a city instead.');
        this.isGeoLoading.set(false);
      },
    );
  }

  clearCoords(): void {
    this.coords.set(null);
  }
}
