import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NotificationService, Notification } from '../../services/notification/notification.service';

@Component({
  selector: 'app-notification',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="notification-container">
      <div *ngFor="let notification of notifications" 
           class="notification notification-{{notification.type}}"
           [@slideIn]>
        <i class="bi" [ngClass]="getIcon(notification.type)"></i>
        <span>{{ notification.message }}</span>
        <button class="btn-close-notification" (click)="remove(notification.id)">
          <i class="bi bi-x"></i>
        </button>
      </div>
    </div>
  `,
  styles: [`
    .notification-container {
      position: fixed;
      top: 70px;
      right: 20px;
      z-index: 10000;
      display: flex;
      flex-direction: column;
      gap: 10px;
      max-width: 400px;
    }

    .notification {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 12px 16px;
      border-radius: 8px;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
      color: white;
      font-size: 14px;
      animation: slideIn 0.3s ease-out;
      min-width: 300px;
    }

    .notification i.bi {
      font-size: 18px;
      flex-shrink: 0;
    }

    .notification span {
      flex: 1;
    }

    .btn-close-notification {
      background: none;
      border: none;
      color: white;
      cursor: pointer;
      padding: 0;
      display: flex;
      align-items: center;
      opacity: 0.8;
      transition: opacity 0.2s;
    }

    .btn-close-notification:hover {
      opacity: 1;
    }

    .notification-success {
      background: #198754;
    }

    .notification-error {
      background: #dc3545;
    }

    .notification-warning {
      background: #ffc107;
      color: #000;
    }

    .notification-warning .btn-close-notification {
      color: #000;
    }

    .notification-info {
      background: #0dcaf0;
      color: #000;
    }

    .notification-info .btn-close-notification {
      color: #000;
    }

    @keyframes slideIn {
      from {
        transform: translateX(400px);
        opacity: 0;
      }
      to {
        transform: translateX(0);
        opacity: 1;
      }
    }

    @media (max-width: 576px) {
      .notification-container {
        right: 10px;
        left: 10px;
        max-width: none;
      }

      .notification {
        min-width: auto;
      }
    }
  `]
})
export class NotificationComponent implements OnInit {
  notifications: Notification[] = [];

  constructor(private notificationService: NotificationService) {}

  ngOnInit() {
    this.notificationService.notifications$.subscribe(notification => {
      this.notifications.push(notification);
      setTimeout(() => this.remove(notification.id), notification.duration);
    });
  }

  remove(id: number) {
    this.notifications = this.notifications.filter(n => n.id !== id);
  }

  getIcon(type: string): string {
    switch (type) {
      case 'success': return 'bi-check-circle-fill';
      case 'error': return 'bi-x-circle-fill';
      case 'warning': return 'bi-exclamation-triangle-fill';
      case 'info': return 'bi-info-circle-fill';
      default: return 'bi-info-circle-fill';
    }
  }
}
