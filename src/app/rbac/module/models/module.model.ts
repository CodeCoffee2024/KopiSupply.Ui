import { AuditDto } from '../../../shared/dtos/audit.model';

export interface Module extends AuditDto {
  id: number;
  name: string;
  description: string;
  icon: string;
  link: string;
}
