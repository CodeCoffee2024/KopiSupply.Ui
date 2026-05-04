import { Injectable } from '@angular/core';

export interface ErrorResult {
  fieldErrors: { [key: string]: string };
  generalError: string;
  specificErrors: { [key: string]: string };
}

@Injectable({
  providedIn: 'root'
})
export class ErrorHandlerService {
  
  handleApiError(response: any, specificFields: string[] = []): ErrorResult {
    const result: ErrorResult = {
      fieldErrors: {},
      generalError: '',
      specificErrors: {}
    };

    if (response?.errors && Array.isArray(response.errors)) {
      response.errors.forEach((err: any) => {
        const fieldName = err.name?.toLowerCase();
        
        if (fieldName && specificFields.includes(fieldName)) {
          result.specificErrors[fieldName] = err.description;
        } else if (fieldName) {
          result.fieldErrors[fieldName] = err.description;
        }
      });
    }

    if (response?.error?.description) {
      result.generalError = response.error.description;
    }

    return result;
  }

  clearErrors(): ErrorResult {
    return {
      fieldErrors: {},
      generalError: '',
      specificErrors: {}
    };
  }
}
