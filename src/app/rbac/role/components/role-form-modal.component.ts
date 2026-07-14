import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { LoadingComponent } from '../../../shared/components/loading/loading.component';
import { StatusBadgePipe } from '../../../shared/pipes/status-badge.pipe';
import { ModuleResponseDto } from '../../module/dtos/module.dto';

@Component({
  selector: 'app-role-form-modal',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, StatusBadgePipe, LoadingComponent],
  templateUrl: './role-form-modal.component.html',
  styles: []
})
export class RoleFormModalComponent implements OnChanges {
  @Input() show = false;
  @Input() isEditMode = false;
  @Input() form!: FormGroup;
  @Input() saving = false;
  @Input() formErrors: { [key: string]: string } = {};
  @Input() generalError = '';
  @Input() moduleError = '';
  @Input() modules: ModuleResponseDto[] = [];
  @Input() selectedModules = new Set<string>();
  
  @Output() close = new EventEmitter<void>();
  @Output() save = new EventEmitter<void>();
  @Output() toggleModule = new EventEmitter<string>();
  @Output() selectAllModules = new EventEmitter<void>();
  @Output() clearAllModules = new EventEmitter<void>();

  activeTab: 'details' | 'modules' = 'details';
  moduleSearch = '';

  ngOnChanges(changes: SimpleChanges) {
    if (changes['show'] && changes['show'].currentValue) {
      this.moduleSearch = '';
      this.activeTab = 'details';
    }
  }

  get f() {
    return this.form.controls;
  }

  get filteredModules(): ModuleResponseDto[] {
    if (!this.moduleSearch) return this.modules;
    const search = this.moduleSearch.toLowerCase();
    return this.modules.filter(m =>
      m.name.toLowerCase().includes(search) ||
      m.description?.toLowerCase().includes(search)
    );
  }

  get selectedCount(): number {
    return this.selectedModules.size;
  }

  onModuleSearch(value: string) {
    this.moduleSearch = value;
  }

  onToggle(id: string) {
    this.toggleModule.emit(id);
  }

  isSelected(id: string): boolean {
    return this.selectedModules.has(id);
  }

  onSelectAll() {
    this.selectAllModules.emit();
  }

  onClearAll() {
    this.clearAllModules.emit();
  }

  onClose() {
    this.close.emit();
  }

  onSave() {
    this.save.emit();
  }
}
