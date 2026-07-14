import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { LoadingComponent } from '../../../shared/components/loading/loading.component';
import { StatusBadgePipe } from '../../../shared/pipes/status-badge.pipe';

@Component({
  selector: 'app-permission-form-modal',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, StatusBadgePipe, LoadingComponent],
  templateUrl: './permission-form-modal.component.html',
  styles: []
})
export class PermissionFormModalComponent {
  @Input() show = false;
  @Input() isEditMode = false;
  @Input() form!: FormGroup;
  @Input() saving = false;
  @Input() formErrors: { [key: string]: string } = {};
  @Input() generalError = '';
  
  @Output() close = new EventEmitter<void>();
  @Output() save = new EventEmitter<void>();

  get f() {
    return this.form.controls;
  }

  onClose() {
    this.close.emit();
  }

  onSave() {
    this.save.emit();
  }
}
