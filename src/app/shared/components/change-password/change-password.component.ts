import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';

@Component({
  selector: 'app-change-password',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './change-password.component.html',
  styles: []
})
export class ChangePasswordComponent {
  @Input() show = false;
  @Input() saving = false;
  @Input() errorMessage = '';
  @Output() close = new EventEmitter<void>();
  @Output() save = new EventEmitter<any>();

  form: FormGroup;
  showCurrentPassword = false;
  showNewPassword = false;
  showRetypePassword = false;

  constructor(private fb: FormBuilder) {
    this.form = this.fb.group({
      currentPassword: ['', Validators.required],
      newPassword: ['', [Validators.required, Validators.minLength(6)]],
      retypePassword: ['', Validators.required]
    }, { validators: this.passwordMatchValidator });
  }

  passwordMatchValidator(g: FormGroup) {
    const newPass = g.get('newPassword')?.value;
    const retypePass = g.get('retypePassword')?.value;
    return newPass === retypePass ? null : { mismatch: true };
  }

  get f() {
    return this.form.controls;
  }

  get passwordMismatch() {
    return this.form.hasError('mismatch') && this.form.get('retypePassword')?.touched;
  }

  onClose() {
    this.form.reset();
    this.showCurrentPassword = false;
    this.showNewPassword = false;
    this.showRetypePassword = false;
    this.close.emit();
  }

  onSave() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.save.emit(this.form.value);
  }
}
