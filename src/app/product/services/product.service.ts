import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiResponse, PagedData } from '../../shared/models/api-response.model';
import { HttpService } from '../../shared/services/http.service';
import {
  CreateProductDto,
  ProductListingFilterDto,
  ProductResponseDto,
  UpdateProductDto,
} from '../dtos/product.dto';

@Injectable({ providedIn: 'root' })
export class ProductService extends HttpService {
  private readonly baseUrl = 'product';

  getProducts(
    filter?: ProductListingFilterDto,
  ): Observable<PagedData<ProductResponseDto>> {
    const params = filter ? filter.toParams() : {};
    return this.get<PagedData<ProductResponseDto>>(this.baseUrl + '/getProducts', {
      params,
    });
  }

  getProductById(id: string): Observable<ApiResponse<ProductResponseDto>> {
    return this.get<ApiResponse<ProductResponseDto>>(`${this.baseUrl}/${id}`);
  }

  createProduct(payload: CreateProductDto): Observable<ApiResponse<ProductResponseDto>> {
    return this.post<ApiResponse<ProductResponseDto>>(this.baseUrl, payload, {
      unwrap: false,
    });
  }

  updateProduct(
    id: string,
    payload: UpdateProductDto,
  ): Observable<ApiResponse<ProductResponseDto>> {
    return this.put<ApiResponse<ProductResponseDto>>(
      `${this.baseUrl}/${id}`,
      payload,
      { unwrap: false },
    );
  }

  deleteProduct(id: string): Observable<ApiResponse<void>> {
    return this.delete<ApiResponse<void>>(`${this.baseUrl}/${id}`, {
      unwrap: false,
    });
  }
}
