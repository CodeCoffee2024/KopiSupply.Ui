import { Injectable } from '@angular/core';
import { Subject, Observable } from 'rxjs';

export interface ConfirmationConfig {
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  type?: 'danger' | 'warning' | 'info';
}

export interface ConfirmationResult {
  confirmed: boolean;
  config: ConfirmationConfig;
}

@Injectable({ providedIn: 'root' })
export class ConfirmationService {
  private confirmationSubject = new Subject<ConfirmationConfig>();
  private resultSubject = new Subject<ConfirmationResult>();

  public confirmation$ = this.confirmationSubject.asObservable();
  public result$ = this.resultSubject.asObservable();

  confirm(config: ConfirmationConfig): Observable<boolean> {
    this.confirmationSubject.next(config);
    
    return new Observable(observer => {
      const subscription = this.result$.subscribe(result => {
        if (result.config === config) {
          observer.next(result.confirmed);
          observer.complete();
          subscription.unsubscribe();
        }
      });
    });
  }

  respond(confirmed: boolean, config: ConfirmationConfig) {
    this.resultSubject.next({ confirmed, config });
  }
}
