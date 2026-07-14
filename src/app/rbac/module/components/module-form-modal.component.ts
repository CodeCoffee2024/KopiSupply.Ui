import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { StatusBadgePipe } from '../../../shared/pipes/status-badge.pipe';
import { PermissionResponseDto } from '../../permission/dtos/permission.dto';
import { LoadingComponent } from '../../../shared/components/loading/loading.component';

const ICONS = [
  'bi-grid', 'bi-speedometer2', 'bi-box', 'bi-bag', 'bi-cart', 'bi-people',
  'bi-person', 'bi-shield', 'bi-lock', 'bi-key', 'bi-gear', 'bi-tools',
  'bi-wrench', 'bi-sliders', 'bi-bar-chart', 'bi-pie-chart', 'bi-graph-up',
  'bi-graph-down', 'bi-clipboard-data', 'bi-file-text', 'bi-files', 'bi-folder',
  'bi-archive', 'bi-journal', 'bi-truck', 'bi-building', 'bi-shop', 'bi-house',
  'bi-bank', 'bi-bell', 'bi-chat', 'bi-envelope', 'bi-telephone', 'bi-calendar',
  'bi-star', 'bi-heart', 'bi-bookmark', 'bi-tag', 'bi-tags', 'bi-cpu',
  'bi-server', 'bi-database', 'bi-cloud', 'bi-wifi', 'bi-cash', 'bi-credit-card',
  'bi-receipt', 'bi-wallet', 'bi-currency-exchange'
];

@Component({
  selector: 'app-module-form-modal',
  standalone: true,
  templateUrl: './module-form-modal.component.html',
  imports: [CommonModule, ReactiveFormsModule, StatusBadgePipe, LoadingComponent],
  styles: []
})
export class ModuleFormModalComponent implements OnChanges {
  @Input() show = false;
  @Input() isEditMode = false;
  @Input() form!: FormGroup;
  @Input() saving = false;
  @Input() formErrors: { [key: string]: string } = {};
  @Input() generalError = '';
  @Input() permissionError = '';
  @Input() permissions: PermissionResponseDto[] = [];
  @Input() selectedPermissions = new Set<string>();
  
  @Output() close = new EventEmitter<void>();
  @Output() save = new EventEmitter<void>();
  @Output() togglePermission = new EventEmitter<string>();
  @Output() selectAllPermissions = new EventEmitter<void>();
  @Output() clearAllPermissions = new EventEmitter<void>();

  activeTab: 'details' | 'permissions' = 'details';
  iconSearch = '';
  permissionSearch = '';
  icons = ICONS;

  ngOnChanges(changes: SimpleChanges) {
    if (changes['show'] && changes['show'].currentValue) {
      this.iconSearch = '';
      this.permissionSearch = '';
      this.activeTab = 'details';
    }
  }

  get f() {
    return this.form.controls;
  }

  get selectedIcon(): string {
    return this.form.get('icon')?.value ?? 'bi-grid';
  }

  get filteredIcons(): string[] {
    return this.icons.filter(i => i.includes(this.iconSearch.toLowerCase()));
  }

  get filteredPermissions(): PermissionResponseDto[] {
    if (!this.permissionSearch) return this.permissions;
    const search = this.permissionSearch.toLowerCase();
    return this.permissions.filter(p =>
      p.name.toLowerCase().includes(search) ||
      p.description?.toLowerCase().includes(search)
    );
  }

  get selectedCount(): number {
    return this.selectedPermissions.size;
  }

  selectIcon(icon: string) {
    this.form.patchValue({ icon });
  }

  onPermissionSearch(value: string) {
    this.permissionSearch = value;
  }

  onToggle(id: string) {
    this.togglePermission.emit(id);
  }

  isSelected(id: string): boolean {
    return this.selectedPermissions.has(id);
  }

  onSelectAll() {
    this.selectAllPermissions.emit();
  }

  onClearAll() {
    this.clearAllPermissions.emit();
  }

  onClose() {
    this.close.emit();
  }

  onSave() {
    this.save.emit();
  }
}
