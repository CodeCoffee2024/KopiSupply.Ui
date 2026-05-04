import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { LoginRequest, LoginResponse } from '../shared/models/auth.model';
import { HttpService } from '../shared/services/http.service';

@Injectable({ providedIn: 'root' })
export class AuthService extends HttpService {
  private readonly TOKEN_KEY = 'auth_token';
  private readonly CONTROLLER = 'auth';

  login(request: LoginRequest): Observable<LoginResponse> {
    return this.get<LoginResponse>(`${this.CONTROLLER}/login`, {
      params: {
        usernameEmail: request.usernameEmail,
        password: request.password,
      },
    });
  }

  saveToken(token: string): void {
    localStorage.setItem(this.TOKEN_KEY, token);
  }

  getToken(): string | null {
    return localStorage.getItem(this.TOKEN_KEY);
  }

  isLoggedIn(): boolean {
    return !!this.getToken();
  }

  logout(): void {
    localStorage.removeItem(this.TOKEN_KEY);
  }
}
