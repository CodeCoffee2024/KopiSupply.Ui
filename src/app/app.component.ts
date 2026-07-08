import { Component, OnInit } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs/operators';
import { AuthService } from './auth/auth.service';
import { UpdatePasswordUserDto } from './rbac/user/dtos/user.dto';
import { UserService } from './rbac/user/services/user.service';
import { NotificationService } from './shared/services/notification/notification.service';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
})
export class AppComponent implements OnInit {
  activeNav = 'modules';
  sidebarCollapsed = false;
  isLoggedIn = false;
  showUserDropdown = false;
  showChangePasswordModal = false;
  changePasswordSaving = false;
  changePasswordError = '';

  constructor(
    private authService: AuthService,
    private userService: UserService,
    private router: Router,
    private notificationService: NotificationService,
  ) {}

  ngOnInit() {
    this.isLoggedIn = this.authService.isLoggedIn();
    this.sidebarCollapsed = window.innerWidth < 768;

    const currentRoute = this.router.url.split('?')[0];
    if (currentRoute.includes('/modules')) this.activeNav = 'modules';
    else if (currentRoute.includes('/permissions')) this.activeNav = 'permissions';
    else if (currentRoute.includes('/roles')) this.activeNav = 'roles';
    else if (currentRoute.includes('/users')) this.activeNav = 'users';
    else if (currentRoute.includes('/units')) this.activeNav = 'units';
    else if (currentRoute.includes('/product-categories')) this.activeNav = 'product-categories';
    else if (currentRoute.includes('/products')) this.activeNav = 'products';

    window.addEventListener('app:login', () => {
      this.isLoggedIn = true;
      this.router.navigate(['/modules']);
    });

    window.addEventListener('app:logout', () => {
      this.isLoggedIn = false;
      this.router.navigate(['/login']);
    });

    this.router.events
      .pipe(filter((event) => event instanceof NavigationEnd))
      .subscribe((event: any) => {
        const url = event.url.split('?')[0];
        if (url.includes('/modules')) this.activeNav = 'modules';
        else if (url.includes('/permissions')) this.activeNav = 'permissions';
        else if (url.includes('/roles')) this.activeNav = 'roles';
        else if (url.includes('/users')) this.activeNav = 'users';
        else if (url.includes('/units')) this.activeNav = 'units';
        else if (url.includes('/product-categories')) this.activeNav = 'product-categories';
        else if (url.includes('/products')) this.activeNav = 'products';
      });
  }

  navigateTo(route: string) {
    console.log('Navigating to:', route);
    this.router
      .navigate([route])
      .then((success) => {
        console.log('Navigation success:', success);
      })
      .catch((err) => {
        console.error('Navigation error:', err);
      });
  }

  toggleSidebar() {
    this.sidebarCollapsed = !this.sidebarCollapsed;
  }

  logout() {
    this.authService.logout();
    this.isLoggedIn = false;
    this.showUserDropdown = false;
  }

  toggleUserDropdown() {
    this.showUserDropdown = !this.showUserDropdown;
  }

  openChangePassword() {
    this.showUserDropdown = false;
    this.changePasswordError = '';
    this.showChangePasswordModal = true;
  }

  onChangePassword(data: any) {
    const dto: UpdatePasswordUserDto = {
      currentPassword: data.currentPassword,
      newPassword: data.newPassword,
    };

    this.changePasswordSaving = true;
    this.changePasswordError = '';

    this.userService.changePassword(dto).subscribe({
      next: (response) => {
        if (response.isSuccess) {
          this.changePasswordSaving = false;
          this.showChangePasswordModal = false;
          this.notificationService.success('Password changed successfully!');
        } else {
          if (
            response.errors &&
            Array.isArray(response.errors) &&
            response.errors.length > 0
          ) {
            this.changePasswordError = response.errors
              .map((e: any) => e.description)
              .join(' ');
          } else if (response.error?.description) {
            this.changePasswordError = response.error.description;
          } else {
            this.changePasswordError = 'Failed to change password';
          }
          this.changePasswordSaving = false;
        }
      },
      error: (err) => {
        if (
          err.error?.errors &&
          Array.isArray(err.error.errors) &&
          err.error.errors.length > 0
        ) {
          this.changePasswordError = err.error.errors
            .map((e: any) => e.description)
            .join(' ');
        } else if (err.error?.error?.description) {
          this.changePasswordError = err.error.error.description;
        } else {
          this.changePasswordError =
            'Failed to change password. Please try again.';
        }
        this.changePasswordSaving = false;
      },
    });
  }
}
