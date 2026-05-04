import { BaseListingFilterDto } from '../../../shared/dtos/base-listing-filter.dto';
import { StatusDto } from '../../../shared/dtos/base.dto';
import { ModuleFragment } from '../../module/dtos/module.dto';

export class CreateRoleDto {
  name: string;
  status: string;
}

export interface UpdateRoleDto {
  name?: string;
  status?: string;
}

export class RoleResponseDto extends StatusDto {
  id!: string;
  name!: string;
  modules?: ModuleFragment[];
  createdAt?: string;
  updatedAt?: string;
}

export class RoleListingFilterDto extends BaseListingFilterDto {
  sortBy?: string;
  sortDirection?: 'asc' | 'desc';
}
