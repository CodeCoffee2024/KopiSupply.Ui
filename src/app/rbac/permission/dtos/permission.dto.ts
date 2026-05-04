import { BaseListingFilterDto } from '../../../shared/dtos/base-listing-filter.dto';
import { StatusDto } from '../../../shared/dtos/base.dto';

export class CreatePermissionDto {
  name: string;
  description: string;
  status: string;
}

export interface UpdatePermissionDto {
  name?: string;
  description?: string;
  status?: string;
}

export class PermissionResponseDto extends StatusDto {
  id!: string;
  name!: string;
  description?: string;
  createdAt?: string;
  updatedAt?: string;
}

export class PermissionListingFilterDto extends BaseListingFilterDto {
  sortBy?: string;
  sortDirection?: 'asc' | 'desc';
}
