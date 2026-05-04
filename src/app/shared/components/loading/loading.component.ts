import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-loading',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="progress-bar-container" *ngIf="show">
      <div class="progress" style="height: 4px; border-radius: 0;">
        <div class="progress-bar progress-bar-striped progress-bar-animated bg-primary" 
             role="progressbar" 
             style="width: 100%"></div>
      </div>
    </div>
  `,
  styles: [`
    .progress-bar-container {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      z-index: 10;
    }
  `]
})
export class LoadingComponent {
  @Input() show = false;
  @Input() message = 'Loading...';
}
