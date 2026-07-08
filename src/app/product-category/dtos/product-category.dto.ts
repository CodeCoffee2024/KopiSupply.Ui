import { BaseListingFilterDto } from '../../shared/dtos/base-listing-filter.dto';
import { StatusDto } from '../../shared/dtos/base.dto';

export class CreateProductCategoryDto {
  name: string;
  description?: string;
  status: string;
}

export interface UpdateProductCategoryDto {
  name?: string;
  description?: string;
  status?: string;
}

export class ProductCategoryResponseDto extends StatusDto {
  id!: string;
  name!: string;
  description?: string;
  createdAt?: string;
  updatedAt?: string;
}

export class ProductCategoryListingFilterDto extends BaseListingFilterDto {
  sortBy?: string;
  sortDirection?: 'asc' | 'desc';
}
