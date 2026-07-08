import { BaseListingFilterDto } from '../../shared/dtos/base-listing-filter.dto';
import { StatusDto } from '../../shared/dtos/base.dto';

export class CreateUnitDto {
  name: string;
  abbreviation: string;
  remarks?: string;
  status: string;
}

export interface UpdateUnitDto {
  name?: string;
  abbreviation?: string;
  remarks?: string;
  status?: string;
}

export class UnitConversionListingFilterDto extends BaseListingFilterDto {
  sortBy?: string;
  unitFromId: string;
  sortDirection?: 'asc' | 'desc';
}
export class UnitResponseDto extends StatusDto {
  id!: string;
  name!: string;
  abbreviation!: string;
  remarks?: string;
  createdAt?: string;
  updatedAt?: string;
  conversions?: UnitConversionFragment[];
}

export interface UnitConversionFragment {
  id: string;
  unitFromId: string;
  unitFromName: string;
  unitFromAbbreviation: string;
  unitToId: string;
  unitToName: string;
  unitToAbbreviation: string;
  factor: number;
  remarks?: string;
}

export class CreateUnitConversionDto {
  unitId: string;
  unitFromId: string;
  unitToId: string;
  factor: number;
  remarks?: string;
}

export interface UpdateUnitConversionDto {
  unitFromId?: string;
  unitToId?: string;
  factor?: number;
  remarks?: string;
}

export class UnitConversionResponseDto {
  id!: string;
  unitId!: string;
  unitFromId!: string;
  unitFromName!: string;
  unitFromAbbreviation!: string;
  unitToId!: string;
  unitToName!: string;
  unitToAbbreviation!: string;
  factor!: number;
  remarks?: string;
  createdAt?: string;
  updatedAt?: string;
}

export class UnitListingFilterDto extends BaseListingFilterDto {
  sortBy?: string;
  sortDirection?: 'asc' | 'desc';
}
