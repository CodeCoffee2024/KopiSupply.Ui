import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { LoadingComponent } from '../../../shared/components/loading/loading.component';
import { UnitResponseDto } from '../../dtos/unit.dto';

@Component({
  selector: 'app-unit-conversion-modal',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, LoadingComponent],
  templateUrl: './unit-conversion-modal.component.html',
  styleUrls: ['./unit-conversion-modal.component.scss']
})
export class UnitConversionModalComponent implements OnChanges {
  @Input() show = false;
  @Input() unitId?: string;
  @Input() currentUnit?: UnitResponseDto;
  @Input() availableUnits: UnitResponseDto[] = [];
  @Input() conversions: any[] = [];
  @Input() loadingConversions = false;
  @Input() savingConversion = false;
  @Input() conversionError = '';
  @Output() close = new EventEmitter<void>();
  @Output() addConversion = new EventEmitter<any>();
  @Output() updateConversion = new EventEmitter<{ id: string, data: any }>();
  @Output() deleteConversion = new EventEmitter<string>();

  conversionForm: FormGroup;
  isEditingConversion = false;
  editingConversionId: string | null = null;

  constructor(private fb: FormBuilder) {
    this.conversionForm = this.buildConversionForm();
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes['unitId'] && this.unitId) {
      this.conversionForm = this.buildConversionForm(this.unitId);
      this.isEditingConversion = false;
      this.editingConversionId = null;
    }
  }

  get cf() {
    return this.conversionForm.controls;
  }

  get editingConversionUnit(): UnitResponseDto | undefined {
    if (this.isEditingConversion) {
      const conversion = this.conversions.find(c => c.id === this.editingConversionId);
      if (conversion) {
        return this.availableUnits.find(u => u.id === conversion.unitToId);
      }
    }
    return undefined;
  }

  onClose() {
    this.close.emit();
  }

  onAddConversion() {
    if (this.conversionForm.invalid) {
      this.conversionForm.markAllAsTouched();
      return;
    }

    const formValue = this.conversionForm.getRawValue();
    this.addConversion.emit({
      unitId: this.unitId!,
      unitFromId: formValue.unitFromId,
      unitToId: formValue.unitToId,
      factor: parseFloat(formValue.factor),
      remarks: formValue.remarks,
    });
  }

  onUpdateConversion() {
    if (this.conversionForm.invalid || !this.editingConversionId) {
      this.conversionForm.markAllAsTouched();
      return;
    }

    const formValue = this.conversionForm.getRawValue();
    this.updateConversion.emit({
      id: this.editingConversionId,
      data: {
        unitFromId: formValue.unitFromId,
        unitToId: formValue.unitToId,
        factor: parseFloat(formValue.factor),
        remarks: formValue.remarks,
      }
    });
  }

  onEditConversion(conversion: any) {
    this.isEditingConversion = true;
    this.editingConversionId = conversion.id;
    this.conversionForm.patchValue({
      unitFromId: conversion.unitFromId,
      unitToId: conversion.unitToId,
      factor: conversion.factor,
      remarks: conversion.remarks || '',
    });
    this.conversionForm.get('unitToId')?.disable();
  }

  onCancelEdit() {
    this.conversionForm = this.buildConversionForm(this.unitId!);
    this.conversionForm.get('unitToId')?.enable();
    this.isEditingConversion = false;
    this.editingConversionId = null;
  }

  onDeleteConversion(id: string) {
    this.deleteConversion.emit(id);
  }

  resetForm() {
    this.conversionForm = this.buildConversionForm(this.unitId);
    this.conversionForm.get('unitToId')?.enable();
    this.isEditingConversion = false;
    this.editingConversionId = null;
  }

  private buildConversionForm(unitFromId?: string): FormGroup {
    return this.fb.group({
      unitFromId: [unitFromId || '', Validators.required],
      unitToId: ['', Validators.required],
      factor: ['', [Validators.required, Validators.min(0.000001)]],
      remarks: [''],
    });
  }
}
