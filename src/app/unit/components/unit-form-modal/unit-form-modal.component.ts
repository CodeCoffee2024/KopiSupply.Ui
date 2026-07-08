import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { LoadingComponent } from '../../../shared/components/loading/loading.component';
import { StatusBadgePipe } from '../../../shared/pipes/status-badge.pipe';
import { UnitResponseDto } from '../../dtos/unit.dto';

@Component({
  selector: 'app-unit-form-modal',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, LoadingComponent, StatusBadgePipe],
  templateUrl: './unit-form-modal.component.html',
  styleUrls: ['./unit-form-modal.component.scss']
})
export class UnitFormModalComponent implements OnChanges {
  @Input() show = false;
  @Input() isEditMode = false;
  @Input() unit?: UnitResponseDto;
  @Input() saving = false;
  @Input() formErrors: { [key: string]: string } = {};
  @Input() generalError = '';
  @Output() close = new EventEmitter<void>();
  @Output() submit = new EventEmitter<any>();

  form: FormGroup;

  constructor(private fb: FormBuilder) {
    this.form = this.buildForm();
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes['unit'] && this.unit) {
      this.form = this.buildForm(this.unit);
    } else if (changes['show'] && this.show && !this.unit) {
      this.form = this.buildForm();
    }
  }

  get f() {
    return this.form.controls;
  }

  onClose() {
    this.close.emit();
  }

  onSubmit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const formValue = this.form.getRawValue();
    this.submit.emit({
      name: formValue.name,
      abbreviation: formValue.abbreviation,
      remarks: formValue.remarks,
      status: formValue.isActive ? 'activ' : 'inact',
    });
  }

  private buildForm(data?: Partial<UnitResponseDto>): FormGroup {
    const isActive = data?.status === 'activ';
    return this.fb.group({
      name: [data?.name ?? '', Validators.required],
      abbreviation: [data?.abbreviation ?? '', Validators.required],
      remarks: [data?.remarks ?? ''],
      isActive: [isActive],
      status: [isActive ? 'activ' : 'inact'],
    });
  }
}
