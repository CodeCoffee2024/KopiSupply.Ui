import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpService } from '../../../shared/services/http.service';
import { CreateRoleDto, RoleListingFilterDto, RoleResponseDto, UpdateRoleDto } from '../dtos/role.dto';
import { PagedData, ApiResponse } from '../../../shared/models/api-response.model';

@Injectable({ providedIn: 'root' })
export class RoleService extends HttpService {
  private readonly baseUrl = 'role';

  getRoles(filter?: RoleListingFilterDto): Observable<PagedData<RoleResponseDto>> {
    const params = filter ? filter.toParams() : {};
    return this.get<PagedData<RoleResponseDto>>(this.baseUrl + '/getRoles', { params });
  }

  getRoleById(id: string): Observable<ApiResponse<RoleResponseDto>> {
    return this.get<ApiResponse<RoleResponseDto>>(`${this.baseUrl}/${id}`);
  }

  createRole(payload: CreateRoleDto): Observable<ApiResponse<RoleResponseDto>> {
    return this.post<ApiResponse<RoleResponseDto>>(this.baseUrl, payload, { unwrap: false });
  }

  updateRole(id: string, payload: UpdateRoleDto): Observable<ApiResponse<RoleResponseDto>> {
    return this.put<ApiResponse<RoleResponseDto>>(`${this.baseUrl}/${id}`, payload, { unwrap: false });
  }

  deleteRole(id: string): Observable<ApiResponse<void>> {
    return this.delete<ApiResponse<void>>(`${this.baseUrl}/${id}`, { unwrap: false });
  }
}
