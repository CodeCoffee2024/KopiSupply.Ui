import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpService } from '../shared/services/http.service';
import { ModuleListingFilterDto } from './module/dtos/module.dto';

@Injectable({ providedIn: 'root' })
export class RbacService extends HttpService {

  private readonly baseUrl = '/api/rbac';

  // Permissions
  getPermissions(): Observable<any[]> {
    return this.get<any[]>(`${this.baseUrl}/permissions`);
  }

  createPermission(payload: any): Observable<any> {
    return this.post(`${this.baseUrl}/permissions`, payload);
  }

  updatePermission(id: number, payload: any): Observable<any> {
    return this.put(`${this.baseUrl}/permissions/${id}`, payload);
  }

  deletePermission(id: number): Observable<any> {
    return this.delete(`${this.baseUrl}/permissions/${id}`);
  }

  // Modules
  getModules(filter?: ModuleListingFilterDto): Observable<any[]> {
    const params = filter ? filter.toParams() : {};
    return this.get<any[]>(`${this.baseUrl}/modules`, { params });
  }

  createModule(payload: any): Observable<any> {
    return this.post(`${this.baseUrl}/modules`, payload);
  }

  updateModule(id: number, payload: any): Observable<any> {
    return this.put(`${this.baseUrl}/modules/${id}`, payload);
  }

  deleteModule(id: number): Observable<any> {
    return this.delete(`${this.baseUrl}/modules/${id}`);
  }
}
