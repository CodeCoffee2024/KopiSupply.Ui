import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ConfirmationService, ConfirmationConfig } from '../../services/confirmation/confirmation.service';

@Component({
  selector: 'app-confirmation',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="modal-backdrop fade show" *ngIf="config" (click)="cancel()"></div>
    <div class="modal fade show d-block" *ngIf="config" tabindex="-1">
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content border-0 shadow">
          <div class="modal-header border-0 pb-2">
            <h5 class="modal-title fw-semibold d-flex align-items-center gap-2">
              <i class="bi" [ngClass]="{
                'bi-exclamation-triangle-fill text-danger': config.type === 'danger',
                'bi-exclamation-circle-fill text-warning': config.type === 'warning',
                'bi-info-circle-fill text-info': config.type === 'info'
              }"></i>
              {{ config.title }}
            </h5>
            <button type="button" class="btn-close" (click)="cancel()"></button>
          </div>
          <div class="modal-body pt-2">
            <p class="mb-0">{{ config.message }}</p>
          </div>
          <div class="modal-footer border-0 pt-2">
            <button class="btn btn-light" (click)="cancel()">
              {{ config.cancelText || 'Cancel' }}
            </button>
            <button 
              class="btn"
              [ngClass]="{
                'btn-danger': config.type === 'danger',
                'btn-warning': config.type === 'warning',
                'btn-primary': config.type === 'info' || !config.type
              }"
              (click)="confirm()">
              {{ config.confirmText || 'Confirm' }}
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: []
})
export class ConfirmationComponent implements OnInit {
  config: ConfirmationConfig | null = null;

  constructor(private confirmationService: ConfirmationService) {}

  ngOnInit() {
    this.confirmationService.confirmation$.subscribe(config => {
      this.config = config;
    });
  }

  confirm() {
    if (this.config) {
      this.confirmationService.respond(true, this.config);
      this.config = null;
    }
  }

  cancel() {
    if (this.config) {
      this.confirmationService.respond(false, this.config);
      this.config = null;
    }
  }
}
