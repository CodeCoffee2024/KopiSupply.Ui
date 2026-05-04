import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { LoadingComponent } from '../../shared/components/loading/loading.component';
import { PaginationComponent } from '../../shared/components/pagination/pagination.component';
import { SortableHeaderComponent } from '../../shared/components/sortable-header/sortable-header.component';
import { SortState } from '../../shared/models/sort.model';
import { StatusBadgePipe } from '../../shared/pipes/status-badge.pipe';
import { ConfirmationService } from '../../shared/services/confirmation/confirmation.service';
import { NotificationService } from '../../shared/services/notification/notification.service';
import {
  ModuleListingFilterDto,
  ModuleResponseDto,
} from '../module/dtos/module.dto';
import { ModuleService } from '../module/services/module.service';
import { RoleFormModalComponent } from './components/role-form-modal.component';
import { RoleListingFilterDto, RoleResponseDto } from './dtos/role.dto';
import { RoleService } from './services/role.service';

@Component({
  selector: 'app-role',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    SortableHeaderComponent,
    PaginationComponent,
    StatusBadgePipe,
    LoadingComponent,
    RoleFormModalComponent,
  ],
  templateUrl: './role.component.html',
  styleUrls: ['./role.component.scss'],
})
export class RoleComponent implements OnInit {
  showModal = false;
  isEditMode = false;
  search = '';
  filterStatus = 'all';
  sort: SortState = { column: 'name', direction: 'asc' };
  editingId: string | null = null;
  loading = false;
  saving = false;
  formErrors: { [key: string]: string } = {};
  generalError = '';
  moduleError = '';

  form: FormGroup;
  roles: RoleResponseDto[] = [];
  modules: ModuleResponseDto[] = [];
  selectedModules = new Set<string>();
  totalCount = 0;
  pageNumber = 1;
  pageSize = 10;
  totalPages = 0;

  constructor(
    private fb: FormBuilder,
    private roleService: RoleService,
    private moduleService: ModuleService,
    private notificationService: NotificationService,
    private confirmationService: ConfirmationService,
  ) {
    this.form = this.buildForm();
  }

  ngOnInit() {
    this.loadRoles();
  }

  loadModules(includedPermissions: string[]) {
    const filter = new ModuleListingFilterDto();
    filter.status = 'activ';
    filter.includes = includedPermissions.join(',');
    this.moduleService.getModules(filter).subscribe({
      next: (response) => {
        if (response) {
          const items = response.items;
          this.modules = Array.isArray(items[0]) ? items[0] : items;
        }
      },
      error: (err) => console.error('Failed to load modules', err),
    });
  }

  loadRoles(resetPage = false) {
    if (resetPage) this.pageNumber = 1;

    this.loading = true;

    const filter = new RoleListingFilterDto();
    filter.search = this.search || undefined;
    filter.status = this.filterStatus !== 'all' ? this.filterStatus : undefined;
    filter.sortBy = this.sort.column ? this.sort.column : undefined;
    filter.sortDirection = this.sort.direction
      ? this.sort.direction
      : undefined;
    filter.pageNumber = this.pageNumber;
    filter.pageSize = this.pageSize;

    this.roleService.getRoles(filter).subscribe({
      next: (response) => {
        if (response) {
          const items = response.items;
          this.roles = Array.isArray(items[0]) ? items[0] : items;
          this.totalCount = response.totalCount;
          this.pageNumber = response.pageNumber;
          this.pageSize = response.pageSize;
          this.totalPages = response.totalPages;
        }
        this.loading = false;
      },
      error: (err) => {
        console.error('Failed to load roles', err);
        this.loading = false;
      },
    });
  }

  get f() {
    return this.form.controls;
  }

  get filtered(): RoleResponseDto[] {
    return this.roles;
  }

  onSort(state: SortState) {
    this.sort = state;
    this.loadRoles(true);
  }

  onPageChange(page: number) {
    this.pageNumber = page;
    this.loadRoles();
  }

  onPageSizeChange(size: number) {
    this.pageSize = size;
    this.loadRoles(true);
  }

  openAdd() {
    this.form = this.buildForm();
    this.isEditMode = false;
    this.editingId = null;
    this.formErrors = {};
    this.generalError = '';
    this.moduleError = '';
    this.selectedModules.clear();
    this.showModal = true;
  }

  openEdit(r: RoleResponseDto) {
    this.loadModules(r.modules!.map((it) => it.id));
    this.form = this.buildForm({
      name: r.name,
      status: r.status,
    });
    this.isEditMode = true;
    this.editingId = r.id;
    this.formErrors = {};
    this.generalError = '';
    this.moduleError = '';
    this.selectedModules.clear();
    if (r.modules && r.modules.length > 0) {
      r.modules.forEach((m) => this.selectedModules.add(m.id));
    }

    this.showModal = true;
  }

  save() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const formValue = this.form.getRawValue();
    const value = {
      ...formValue,
      status: formValue.isActive ? 'activ' : 'inact',
      moduleIds: Array.from(this.selectedModules),
    };
    delete value.isActive;

    this.saving = true;
    this.formErrors = {};
    this.generalError = '';
    this.moduleError = '';

    if (this.isEditMode && this.editingId !== null) {
      this.roleService.updateRole(this.editingId, value).subscribe({
        next: (response) => {
          if (response.isSuccess) {
            this.saving = false;
            this.showModal = false;
            this.notificationService.success('Role updated successfully!');
            this.loadRoles();
          } else {
            this.handleError(response);
            this.saving = false;
          }
        },
        error: (err) => {
          this.handleError(err.error);
          this.notificationService.error('Failed to update role');
          this.saving = false;
        },
      });
    } else {
      this.roleService.createRole(value).subscribe({
        next: (response) => {
          if (response.isSuccess) {
            this.saving = false;
            this.showModal = false;
            this.notificationService.success('Role created successfully!');
            this.loadRoles();
          } else {
            this.handleError(response);
            this.saving = false;
          }
        },
        error: (err) => {
          this.handleError(err.error);
          this.notificationService.error('Failed to create role');
          this.saving = false;
        },
      });
    }
  }

  confirmDelete(id: string, name: string) {
    this.confirmationService
      .confirm({
        title: 'Delete Role',
        message: `Are you sure you want to delete "${name}"? This action cannot be undone.`,
        confirmText: 'Delete',
        cancelText: 'Cancel',
        type: 'danger',
      })
      .subscribe((confirmed) => {
        if (confirmed) {
          this.delete(id);
        }
      });
  }

  delete(id: string) {
    this.loading = true;

    this.roleService.deleteRole(id).subscribe({
      next: (response) => {
        if (response.isSuccess) {
          this.notificationService.success('Role deleted successfully!');
          this.loadRoles();
        } else {
          this.notificationService.error('Failed to delete role');
          this.loading = false;
        }
      },
      error: (err) => {
        this.notificationService.error('Failed to delete role');
        this.loading = false;
      },
    });
  }

  toggleModule(id: string) {
    if (this.selectedModules.has(id)) {
      this.selectedModules.delete(id);
    } else {
      this.selectedModules.add(id);
    }
  }

  selectAllModules() {
    this.modules.forEach((m) => this.selectedModules.add(m.id));
  }

  clearAllModules() {
    this.selectedModules.clear();
  }

  private buildForm(data?: Partial<RoleResponseDto>): FormGroup {
    const isActive = data?.status === 'activ';
    return this.fb.group({
      name: [data?.name ?? '', Validators.required],
      isActive: [isActive],
      status: [isActive ? 'activ' : 'inact'],
    });
  }

  private handleError(response: any) {
    if (response?.errors && Array.isArray(response.errors)) {
      response.errors.forEach((err: any) => {
        const fieldName = err.name?.toLowerCase();
        if (fieldName) {
          if (fieldName === 'module') {
            this.moduleError = err.description;
          } else {
            this.formErrors[fieldName] = err.description;
          }
        }
      });
    }
    if (response?.error?.description) {
      this.generalError = response.error.description;
    }
  }
}
