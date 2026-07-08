import { Injectable } from '@angular/core';
import { HttpInterceptor, HttpRequest, HttpHandler, HttpEvent, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { Router } from '@angular/router';
import { AuthService } from '../../auth/auth.service';
import { NotificationService } from '../services/notification/notification.service';

@Injectable()
export class ErrorInterceptor implements HttpInterceptor {

  constructor(
    private authService: AuthService,
    private notificationService: NotificationService,
    private router: Router
  ) {}

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    return next.handle(req).pipe(
      catchError((error: HttpErrorResponse) => {
        if (error.status === 401) {
          this.authService.logout();
          this.notificationService.warning('Session expired. Please login again.', 5000);
          this.router.navigate(['/login']);
        } else if (error.status === 403) {
          this.authService.logout();
          this.notificationService.error('Access denied. Please login again.');
          this.router.navigate(['/login']);
        } else if (error.status === 404) {
          this.notificationService.error('Resource not found.');
        } else if (error.status === 500) {
          this.notificationService.error('Server error. Please try again later.');
        } else if (error.status === 0) {
          this.notificationService.error('Network error. Please check your connection.');
        }
        
        return throwError(() => error);
      })
    );
  }
}
