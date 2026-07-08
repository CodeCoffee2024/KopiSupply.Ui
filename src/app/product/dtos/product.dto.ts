import { BaseListingFilterDto } from '../../shared/dtos/base-listing-filter.dto';
import { StatusDto } from '../../shared/dtos/base.dto';

export class CreateProductDto {
  name: string;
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
  unitId!: string;
  unitName!: string;
  unitAbbreviation!: string;
  productCategoryId!: string;
  productCategoryName!: string;
  remarks?: string;
  createdAt?: string;
  updatedAt?: string;
  createdBy?: string;
  updatedBy?: string;
}

export class ProductListingFilterDto extends BaseListingFilterDto {
  unitId?: string;
  productCategoryId?: string;
  sortBy?: string;
  sortDirection?: 'asc' | 'desc';
}
