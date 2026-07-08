import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { AuthService } from '../auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss'],
})
export class LoginComponent {
  form: FormGroup;
  loading = false;
  error = '';
  showPassword = false;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
  ) {
    this.form = this.fb.group({
      usernameEmail: ['', Validators.required],
      password: ['', Validators.required],
    });
  }

  get f() {
    return this.form.controls;
  }

  login() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.loading = true;
    this.error = '';

    this.authService.login(this.form.getRawValue()).subscribe({
      next: (res) => {
        this.authService.saveToken(res.token);
        this.loading = false;
        window.dispatchEvent(new CustomEvent('app:login'));
      },
      error: (err) => {
        if (err.error?.error?.description) {
          this.error = err.error.error.description;
        } else if (err.error?.errors && Array.isArray(err.error.errors) && err.error.errors.length > 0) {
          this.error = err.error.errors.map((e: any) => e.description).join(' ');
        } else if (err.message) {
          this.error = err.message;
        } else {
          this.error = 'Login failed. Please try again.';
        }
        this.loading = false;
      },
    });
  }
}
