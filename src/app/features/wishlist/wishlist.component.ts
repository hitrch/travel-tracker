import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { WishlistService } from '../../core/services/wishlist.service';

@Component({
  selector: 'app-wishlist',
  imports: [RouterLink],
  templateUrl: './wishlist.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WishlistComponent {
  private wishlistService = inject(WishlistService);
  protected wishlist = this.wishlistService.wishlist;

  remove(id: string): void {
    this.wishlistService.remove(id);
  }
}