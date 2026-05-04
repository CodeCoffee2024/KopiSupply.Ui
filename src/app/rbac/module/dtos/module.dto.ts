import { BaseListingFilterDto } from '../../../shared/dtos/base-listing-filter.dto';
import { StatusDto } from '../../../shared/dtos/base.dto';
import { UserFragment } from '../../user/dtos/user.dto';

export class CreateModuleDto {
  name: string;
  description: string;
  icon: string;
  link: string;
  status: string;
}

export interface UpdateModuleDto {
  name?: string;
  description?: string;
  icon?: string;
  link?: string;
  status?: string;
}

export class ModuleResponseDto extends StatusDto {
  id!: string;
  name!: string;
  link!: string;
  description?: string;
  icon?: string;
  createdAt?: string;
  updatedAt?: string;
  createdByUser: UserFragment;
  permissions?: PermissionFragment[];
}

export interface PermissionFragment {
  id: string;
  name: string;
}

export interface ModuleFragment {
  id: string;
  name: string;
  description: string;
}

export class ModuleListingFilterDto extends BaseListingFilterDto {
  sortBy?: string;
  sortDirection?: 'asc' | 'desc';
}
