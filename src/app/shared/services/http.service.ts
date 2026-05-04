import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { ApiResponse } from '../models/api-response.model';

export interface HttpOptions {
  headers?: HttpHeaders | { [header: string]: string | string[] };
  params?: HttpParams | { [param: string]: string | string[] };
  unwrap?: boolean;
}

@Injectable({ providedIn: 'root' })
export class HttpService {
  BASE_URL = 'http://localhost:5128/api/';
  constructor(protected http: HttpClient) {}

  get<T>(url: string, options?: HttpOptions): Observable<T> {
    const unwrap = options?.unwrap !== false;
    return this.http
      .get<ApiResponse<T>>(this.BASE_URL + url, options)
      .pipe(map((res) => unwrap ? res.data : res as any));
  }

  post<T>(url: string, body: any, options?: HttpOptions): Observable<T> {
    const unwrap = options?.unwrap !== false;
    return this.http
      .post<ApiResponse<T>>(this.BASE_URL + url, body, options)
      .pipe(map((res) => unwrap ? res.data : res as any));
  }

  put<T>(url: string, body: any, options?: HttpOptions): Observable<T> {
    const unwrap = options?.unwrap !== false;
    return this.http
      .put<ApiResponse<T>>(this.BASE_URL + url, body, options)
      .pipe(map((res) => unwrap ? res.data : res as any));
  }

  patch<T>(url: string, body: any, options?: HttpOptions): Observable<T> {
    const unwrap = options?.unwrap !== false;
    return this.http
      .patch<ApiResponse<T>>(this.BASE_URL + url, body, options)
      .pipe(map((res) => unwrap ? res.data : res as any));
  }

  delete<T>(url: string, options?: HttpOptions): Observable<T> {
    const unwrap = options?.unwrap !== false;
    return this.http
      .delete<ApiResponse<T>>(this.BASE_URL + url, options)
      .pipe(map((res) => unwrap ? res.data : res as any));
  }
}
