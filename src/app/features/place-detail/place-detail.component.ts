import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  computed,
  inject,
  signal,
} from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { PlaceDetail } from '../../core/models/place.model';
import { PlacesApiService } from '../../core/services/places-api.service';
import { WishlistService } from '../../core/services/wishlist.service';

@Component({
  selector: 'app-place-detail',
  templateUrl: './place-detail.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PlaceDetailComponent implements OnInit {
  private api = inject(PlacesApiService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private wishlistService = inject(WishlistService);

  place = signal<PlaceDetail | null>(null);
  isLoading = signal(true);
  error = signal<string | null>(null);

  isSaved = computed(() => {
    const p = this.place();
    return p ? this.wishlistService.isInWishlist(p.id) : false;
  });

  wishlistBtnClass = computed(
    () =>
      'shrink-0 text-sm px-4 py-2 rounded-full font-medium transition-colors ' +
      (this.isSaved()
        ? 'bg-blue-600 text-white'
        : 'border border-blue-600 text-blue-600 hover:bg-blue-50'),
  );

  ngOnInit(): void {
    const title = this.route.snapshot.paramMap.get('id');
    if (!title) {
      this.router.navigate(['/search']);
      return;
    }

    this.api.getDetail(title).subscribe({
      next: detail => {
        this.place.set(detail);
        this.isLoading.set(false);
      },
      error: () => {
        this.error.set('Could not load place details.');
        this.isLoading.set(false);
      },
    });
  }

  toggleWishlist(): void {
    const p = this.place();
    if (!p) return;
    this.isSaved() ? this.wishlistService.remove(p.id) : this.wishlistService.add(p);
  }

  goBack(): void {
    this.router.navigate(['/search']);
  }
}
