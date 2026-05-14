import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { Place } from '../../../core/models/place.model';
import { PlaceCardComponent } from '../place-card/place-card.component';

@Component({
  selector: 'app-place-list',
  imports: [PlaceCardComponent],
  templateUrl: './place-list.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PlaceListComponent {
  places = input.required<Place[]>();
  hasSearched = input<boolean>(false);
}