import { BaseListingFilterDto } from '../../../shared/dtos/base-listing-filter.dto';
import { StatusDto } from '../../../shared/dtos/base.dto';

export class UserFragment {
  lastName: string;
  firstName: string;
}

export class CreateUserDto {
  firstName: string;
  middleName?: string;
  lastName: string;
  email: string;
  userName: string;
  password: string;
  status: string;
  roleIds: string[];
}

export interface UpdateUserDto {
  firstName?: string;
  middleName?: string;
  lastName?: string;
  email?: string;
  userName?: string;
  password?: string;
  status?: string;
  roleIds?: string[];
}

export class UserResponseDto extends StatusDto {
  id!: string;
  firstName!: string;
  middleName?: string;
  lastName!: string;
  email!: string;
  userName!: string;
  createdAt?: string;
  updatedAt?: string;
  userRoles?: RoleFragment[];
}

export interface RoleFragment {
  id: string;
  name: string;
}
export interface UpdatePasswordUserDto {
  currentPassword: string;
  newPassword: string;
}

export class UserListingFilterDto extends BaseListingFilterDto {
  sortBy?: string;
  sortDirection?: 'asc' | 'desc';
}
