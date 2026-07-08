import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiResponse, PagedData } from '../../shared/models/api-response.model';
import { HttpService } from '../../shared/services/http.service';
import {
  CreateUnitConversionDto,
  UnitConversionListingFilterDto,
  UnitConversionResponseDto,
  UpdateUnitConversionDto,
} from '../dtos/unit.dto';

@Injectable({ providedIn: 'root' })
export class UnitConversionService extends HttpService {
  private readonly baseUrl = 'unit-conversion';

  createConversion(
    payload: CreateUnitConversionDto,
  ): Observable<ApiResponse<UnitConversionResponseDto>> {
    return this.post<ApiResponse<UnitConversionResponseDto>>(
      this.baseUrl,
      payload,
      { unwrap: false },
    );
  }
  getUnitConversions(
    filter?: UnitConversionListingFilterDto,
  ): Observable<PagedData<UnitConversionResponseDto>> {
    const params = filter ? filter.toParams() : {};
    return this.get<PagedData<UnitConversionResponseDto>>(
      this.baseUrl + '/GetUnitConversions',
      {
        params,
      },
    );
  }
  updateConversion(
    id: string,
    payload: UpdateUnitConversionDto,
  ): Observable<ApiResponse<UnitConversionResponseDto>> {
    return this.put<ApiResponse<UnitConversionResponseDto>>(
      `${this.baseUrl}/${id}`,
      payload,
      { unwrap: false },
    );
  }

  deleteConversion(id: string): Observable<ApiResponse<void>> {
    return this.delete<ApiResponse<void>>(`${this.baseUrl}/${id}`, {
      unwrap: false,
    });
  }
}
