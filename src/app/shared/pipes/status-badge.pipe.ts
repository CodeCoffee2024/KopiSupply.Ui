import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'statusBadge',
  standalone: true,
})
export class StatusBadgePipe implements PipeTransform {
  transform(value: boolean | string | undefined): {
    label: string;
    class: string;
  } {
    // Handle boolean
    if (typeof value === 'boolean') {
      return value
        ? { label: 'Active', class: 'bg-success' }
        : { label: 'Inactive', class: 'bg-secondary' };
    }

    // Handle string status
    if (typeof value === 'string') {
      const status = value.toLowerCase();
      return status === 'activ'
        ? { label: 'Active', class: 'bg-success' }
        : { label: 'Inactive', class: 'bg-secondary' };
    }

    // Default to inactive
    return { label: 'Inactive', class: 'bg-secondary' };
  }
}
