import { Pipe, PipeTransform } from '@angular/core';

@Pipe({ name: 'distance' })
export class DistancePipe implements PipeTransform {
  transform(metres: number): string {
    return metres >= 1000 ? `${(metres / 1000).toFixed(1)} km` : `${metres} m`;
  }
}