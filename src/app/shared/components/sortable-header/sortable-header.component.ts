import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SortState } from '../../models/sort.model';

@Component({
  selector: 'app-sortable-header',
  standalone: true,
  imports: [CommonModule],
  template: `
    <span class="sortable-header" (click)="onClick()">
      {{ label }}
      <span class="sort-icons ms-1">
        <i class="bi" [ngClass]="{
          'bi-chevron-up':   sort.column === column && sort.direction === 'asc',
          'bi-chevron-down': sort.column === column && sort.direction === 'desc',
          'bi-chevron-expand text-muted opacity-50': sort.column !== column
        }"></i>
      </span>
    </span>
  `,
  styles: [`
    .sortable-header {
      cursor: pointer;
      user-select: none;
      white-space: nowrap;
      &:hover { color: #0d6efd; }
    }
  `]
})
export class SortableHeaderComponent {
  @Input() label = '';
  @Input() column = '';
  @Input() sort: SortState = { column: '', direction: '' };
  @Output() sortChange = new EventEmitter<SortState>();

  onClick() {
    const direction =
      this.sort.column !== this.column ? 'asc' :
      this.sort.direction === 'asc'    ? 'desc' : 'asc';
    this.sortChange.emit({ column: this.column, direction });
  }
}
