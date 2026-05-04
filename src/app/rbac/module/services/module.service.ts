import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpService } from '../../../shared/services/http.service';
import { CreateModuleDto, ModuleListingFilterDto, ModuleResponseDto, UpdateModuleDto } from '../dtos/module.dto';
import { PagedData, ApiResponse } from '../../../shared/models/api-response.model';

@Injectable({ providedIn: 'root' })
export class ModuleService extends HttpService {
  private readonly baseUrl = 'module';

  getModules(filter?: ModuleListingFilterDto): Observable<PagedData<ModuleResponseDto>> {
    const params = filter ? filter.toParams() : {};
    return this.get<PagedData<ModuleResponseDto>>(this.baseUrl + '/getModules', { params });
  }

  getModuleById(id: string): Observable<ApiResponse<ModuleResponseDto>> {
    return this.get<ApiResponse<ModuleResponseDto>>(`${this.baseUrl}/${id}`);
  }

  createModule(payload: CreateModuleDto): Observable<ApiResponse<ModuleResponseDto>> {
    return this.post<ApiResponse<ModuleResponseDto>>(this.baseUrl, payload, { unwrap: false });
  }

  updateModule(id: string, payload: UpdateModuleDto): Observable<ApiResponse<ModuleResponseDto>> {
    return this.put<ApiResponse<ModuleResponseDto>>(`${this.baseUrl}/${id}`, payload, { unwrap: false });
  }

  deleteModule(id: string): Observable<ApiResponse<void>> {
    return this.delete<ApiResponse<void>>(`${this.baseUrl}/${id}`, { unwrap: false });
  }
}
