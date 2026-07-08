import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiResponse, PagedData } from '../../shared/models/api-response.model';
import { HttpService } from '../../shared/services/http.service';
import {
  CreateProductCategoryDto,
  ProductCategoryListingFilterDto,
  ProductCategoryResponseDto,
  UpdateProductCategoryDto,
} from '../dtos/product-category.dto';

@Injectable({ providedIn: 'root' })
export class ProductCategoryService extends HttpService {
  private readonly baseUrl = 'product-category';

  getProductCategories(
    filter?: ProductCategoryListingFilterDto,
  ): Observable<PagedData<ProductCategoryResponseDto>> {
    const params = filter ? filter.toParams() : {};
    return this.get<PagedData<ProductCategoryResponseDto>>(this.baseUrl + '/getProductCategories', {
      params,
    });
  }

  getProductCategoryById(id: string): Observable<ApiResponse<ProductCategoryResponseDto>> {
    return this.get<ApiResponse<ProductCategoryResponseDto>>(`${this.baseUrl}/${id}`);
  }

  createProductCategory(payload: CreateProductCategoryDto): Observable<ApiResponse<ProductCategoryResponseDto>> {
    return this.post<ApiResponse<ProductCategoryResponseDto>>(this.baseUrl, payload, {
      unwrap: false,
    });
  }

  updateProductCategory(
    id: string,
    payload: UpdateProductCategoryDto,
  ): Observable<ApiResponse<ProductCategoryResponseDto>> {
    return this.put<ApiResponse<ProductCategoryResponseDto>>(
      `${this.baseUrl}/${id}`,
      payload,
      { unwrap: false },
    );
  }

  deleteProductCategory(id: string): Observable<ApiResponse<void>> {
    return this.delete<ApiResponse<void>>(`${this.baseUrl}/${id}`, {
      unwrap: false,
    });
  }
}
