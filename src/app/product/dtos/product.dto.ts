import { BaseListingFilterDto } from '../../shared/dtos/base-listing-filter.dto';
import { StatusDto } from '../../shared/dtos/base.dto';

export class CreateProductDto {
  name: string;
  description?: string;
  price: number;
  reorderPoint: number;
  quantity: number;
  unitId: string;
  productCategoryId: string;
  remarks?: string;
  status: string;
}

export interface UpdateProductDto {
  name?: string;
  description?: string;
  price?: number;
  reorderPoint?: number;
  quantity?: number;
  unitId?: string;
  productCategoryId?: string;
  remarks?: string;
  status?: string;
}

export class ProductResponseDto extends StatusDto {
  id!: string;
  name!: string;
  price!: number;
  reorderPoint!: number;
  quantity!: number;
  description?: string;
  remarks?: string;
  createdOn?: string;
  updatedOn?: string;

  unit!: { id: string; name: string; abbreviation: string };
  productCategory!: { id: string; name: string };
}

export class ProductListingFilterDto extends BaseListingFilterDto {
  unitIds?: string;
  productCategoryIds?: string;
  sortBy?: string;
  sortDirection?: 'asc' | 'desc';
}
