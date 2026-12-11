import { Pipe, PipeTransform } from '@angular/core';
import { formatEur } from './money';

/** {{ 2000 | eur }} shows "20.00 EUR". */
@Pipe({ name: 'eur' })
export class EurPipe implements PipeTransform {
  transform(cents: number): string {
    return formatEur(cents);
  }
}
