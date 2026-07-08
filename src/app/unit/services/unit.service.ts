import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiResponse, PagedData } from '../../shared/models/api-response.model';
import { HttpService } from '../../shared/services/http.service';
import {
  CreateUnitDto,
  UnitListingFilterDto,
  UnitResponseDto,
  UpdateUnitDto,
} from '../dtos/unit.dto';

@Injectable({ providedIn: 'root' })
export class UnitService extends HttpService {
  private readonly baseUrl = 'unit';

  getUnits(
    filter?: UnitListingFilterDto,
  ): Observable<PagedData<UnitResponseDto>> {
    const params = filter ? filter.toParams() : {};
    return this.get<PagedData<UnitResponseDto>>(this.baseUrl + '/getUnits', {
      params,
    });
  }

  getUnitById(id: string): Observable<ApiResponse<UnitResponseDto>> {
    return this.get<ApiResponse<UnitResponseDto>>(`${this.baseUrl}/${id}`);
  }

  createUnit(payload: CreateUnitDto): Observable<ApiResponse<UnitResponseDto>> {
    return this.post<ApiResponse<UnitResponseDto>>(this.baseUrl, payload, {
      unwrap: false,
    });
  }

  updateUnit(
    id: string,
    payload: UpdateUnitDto,
  ): Observable<ApiResponse<UnitResponseDto>> {
    return this.put<ApiResponse<UnitResponseDto>>(
      `${this.baseUrl}/${id}`,
      payload,
      { unwrap: false },
    );
  }

  deleteUnit(id: string): Observable<ApiResponse<void>> {
    return this.delete<ApiResponse<void>>(`${this.baseUrl}/${id}`, {
      unwrap: false,
    });
  }
}
