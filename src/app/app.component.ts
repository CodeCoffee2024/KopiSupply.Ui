import { Component, OnInit } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';
import { AuthService } from './auth/auth.service';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent implements OnInit {
  activeNav = 'modules';
  sidebarCollapsed = false;
  isLoggedIn = false;

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit() {
    this.isLoggedIn = this.authService.isLoggedIn();
    this.sidebarCollapsed = window.innerWidth < 768;
    
    if (this.isLoggedIn) {
      this.router.navigate(['/modules']);
    }
    
    window.addEventListener('app:login', () => {
      this.isLoggedIn = true;
      this.router.navigate(['/modules']);
    });

    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe((event: any) => {
      const url = event.url.split('?')[0];
      if (url.includes('/modules')) this.activeNav = 'modules';
      else if (url.includes('/permissions')) this.activeNav = 'permissions';
      else if (url.includes('/roles')) this.activeNav = 'roles';
      else if (url.includes('/users')) this.activeNav = 'users';
    });
  }

  navigateTo(route: string) {
    console.log('Navigating to:', route);
    this.router.navigate([route]).then(success => {
      console.log('Navigation success:', success);
    }).catch(err => {
      console.error('Navigation error:', err);
    });
  }

  toggleSidebar() {
    this.sidebarCollapsed = !this.sidebarCollapsed;
  }

  logout() {
    this.authService.logout();
    this.isLoggedIn = false;
  }
}
