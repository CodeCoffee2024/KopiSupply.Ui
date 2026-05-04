import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import {
  ApiResponse,
  PagedData,
} from '../../../shared/models/api-response.model';
import { HttpService } from '../../../shared/services/http.service';
import {
  CreatePermissionDto,
  PermissionListingFilterDto,
  PermissionResponseDto,
  UpdatePermissionDto,
} from '../dtos/permission.dto';

@Injectable({ providedIn: 'root' })
export class PermissionService extends HttpService {
  private readonly baseUrl = 'permission';

  getPermissions(
    filter?: PermissionListingFilterDto,
  ): Observable<PagedData<PermissionResponseDto>> {
    const params = filter ? filter.toParams() : {};
    return this.get<PagedData<PermissionResponseDto>>(
      this.baseUrl + '/getPermissions',
      { params },
    );
  }

  getPermissionById(
    id: string,
  ): Observable<ApiResponse<PermissionResponseDto>> {
    return this.get<ApiResponse<PermissionResponseDto>>(
      `${this.baseUrl}/${id}`,
    );
  }

  createPermission(
    payload: CreatePermissionDto,
  ): Observable<ApiResponse<PermissionResponseDto>> {
    return this.post<ApiResponse<PermissionResponseDto>>(
      this.baseUrl,
      payload,
      { unwrap: false },
    );
  }

  updatePermission(
    id: string,
    payload: UpdatePermissionDto,
  ): Observable<ApiResponse<PermissionResponseDto>> {
    return this.put<ApiResponse<PermissionResponseDto>>(
      `${this.baseUrl}/${id}`,
      payload,
      { unwrap: false },
    );
  }

  deletePermission(id: string): Observable<ApiResponse<void>> {
    return this.delete<ApiResponse<void>>(`${this.baseUrl}/${id}`, {
      unwrap: false,
    });
  }
}
