import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { Router } from '@angular/router';
import { Place } from '../../../core/models/place.model';
import { WishlistService } from '../../../core/services/wishlist.service';
import { DistancePipe } from '../../../shared/pipes/distance.pipe';

@Component({
  selector: 'app-place-card',
  imports: [DistancePipe],
  templateUrl: './place-card.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PlaceCardComponent {
  private wishlist = inject(WishlistService);
  private router = inject(Router);

  place = input.required<Place>();

  isSaved = computed(() => this.wishlist.isInWishlist(this.place().id));

  btnClass = computed(() =>
    'mt-auto self-start text-xs px-3 py-1.5 rounded-full font-medium transition-colors ' +
    (this.isSaved()
      ? 'bg-blue-600 text-white'
      : 'border border-blue-600 text-blue-600 hover:bg-blue-50'),
  );

  toggleWishlist(event: MouseEvent): void {
    event.stopPropagation();
    this.isSaved() ? this.wishlist.remove(this.place().id) : this.wishlist.add(this.place());
  }

  goToDetail(): void {
    this.router.navigate(['/place', this.place().title]);
  }
}
