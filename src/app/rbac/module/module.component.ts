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
  PermissionListingFilterDto,
  PermissionResponseDto,
} from '../permission/dtos/permission.dto';
import { PermissionService } from '../permission/services/permission.service';
import { ModuleFormModalComponent } from './components/module-form-modal.component';
import { ModuleListingFilterDto, ModuleResponseDto } from './dtos/module.dto';
import { ModuleService } from './services/module.service';

@Component({
  selector: 'app-module',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    SortableHeaderComponent,
    PaginationComponent,
    StatusBadgePipe,
    LoadingComponent,
    ModuleFormModalComponent,
  ],
  templateUrl: './module.component.html',
  styleUrls: ['./module.component.scss'],
})
export class ModuleComponent implements OnInit {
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
  permissionError = '';

  form: FormGroup;
  modules: ModuleResponseDto[] = [];
  permissions: PermissionResponseDto[] = [];
  selectedPermissions = new Set<string>();
  totalCount = 0;
  pageNumber = 1;
  pageSize = 10;
  totalPages = 0;

  constructor(
    private fb: FormBuilder,
    private moduleService: ModuleService,
    private permissionService: PermissionService,
    private notificationService: NotificationService,
    private confirmationService: ConfirmationService,
  ) {
    this.form = this.buildForm();
  }

  ngOnInit() {
    this.loadModules();
  }

  loadPermissions(includedPermissions: string[]) {
    const filter = new PermissionListingFilterDto();
    filter.status = 'activ';
    filter.includes = includedPermissions.join(',');
    this.permissionService.getPermissions(filter).subscribe({
      next: (response) => {
        if (response) {
          const items = response.items;
          this.permissions = Array.isArray(items[0]) ? items[0] : items;
        }
      },
      error: (err) => console.error('Failed to load permissions', err),
    });
  }

  loadModules(resetPage = false) {
    if (resetPage) this.pageNumber = 1;

    this.loading = true;

    const filter = new ModuleListingFilterDto();
    filter.search = this.search || undefined;
    filter.status = this.filterStatus !== 'all' ? this.filterStatus : undefined;
    filter.sortBy = this.sort.column ? this.sort.column : undefined;
    filter.sortDirection = this.sort.direction
      ? this.sort.direction
      : undefined;
    filter.pageNumber = this.pageNumber;
    filter.pageSize = this.pageSize;

    this.moduleService.getModules(filter).subscribe({
      next: (response) => {
        if (response) {
          const items = response.items;
          this.modules = Array.isArray(items[0]) ? items[0] : items;
          this.totalCount = response.totalCount;
          this.pageNumber = response.pageNumber;
          this.pageSize = response.pageSize;
          this.totalPages = response.totalPages;
        }
        this.loading = false;
      },
      error: (err) => {
        console.error('Failed to load modules', err);
        this.loading = false;
      },
    });
  }

  get f() {
    return this.form.controls;
  }

  get filtered(): ModuleResponseDto[] {
    return this.modules;
  }

  onSort(state: SortState) {
    this.sort = state;
    this.loadModules(true);
  }

  onPageChange(page: number) {
    this.pageNumber = page;
    this.loadModules();
  }

  onPageSizeChange(size: number) {
    this.pageSize = size;
    this.loadModules(true);
  }

  openAdd() {
    this.form = this.buildForm();
    this.isEditMode = false;
    this.editingId = null;
    this.formErrors = {};
    this.generalError = '';
    this.permissionError = '';
    this.selectedPermissions.clear();
    this.showModal = true;
  }

  openEdit(m: ModuleResponseDto) {
    this.loadPermissions(m.permissions!.map((it) => it.id));
    this.form = this.buildForm({
      name: m.name,
      description: m.description || '',
      icon: m.icon || 'bi-grid',
      link: m.link,
      status: m.status,
    });
    this.isEditMode = true;
    this.editingId = m.id;
    this.formErrors = {};
    this.generalError = '';
    this.permissionError = '';
    this.selectedPermissions.clear();

    if (m.permissions && m.permissions.length > 0) {
      m.permissions.forEach((p) => this.selectedPermissions.add(p.id));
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
      permissionIds: Array.from(this.selectedPermissions),
    };
    delete value.isActive;

    this.saving = true;
    this.formErrors = {};
    this.generalError = '';
    this.permissionError = '';

    if (this.isEditMode && this.editingId !== null) {
      this.moduleService.updateModule(this.editingId, value).subscribe({
        next: (response) => {
          if (response.isSuccess) {
            this.saving = false;
            this.showModal = false;
            this.notificationService.success('Module updated successfully!');
            this.loadModules();
          } else {
            this.handleError(response);
            this.saving = false;
          }
        },
        error: (err) => {
          this.handleError(err.error);
          this.notificationService.error('Failed to update module');
          this.saving = false;
        },
      });
    } else {
      this.moduleService.createModule(value).subscribe({
        next: (response) => {
          if (response.isSuccess) {
            this.saving = false;
            this.showModal = false;
            this.notificationService.success('Module created successfully!');
            this.loadModules();
          } else {
            this.handleError(response);
            this.saving = false;
          }
        },
        error: (err) => {
          this.handleError(err.error);
          this.notificationService.error('Failed to create module');
          this.saving = false;
        },
      });
    }
  }

  confirmDelete(id: string, name: string) {
    this.confirmationService
      .confirm({
        title: 'Delete Module',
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

    this.moduleService.deleteModule(id).subscribe({
      next: (response) => {
        if (response.isSuccess) {
          this.notificationService.success('Module deleted successfully!');
          this.loadModules();
        } else {
          this.notificationService.error('Failed to delete module');
          this.loading = false;
        }
      },
      error: (err) => {
        this.notificationService.error('Failed to delete module');
        this.loading = false;
      },
    });
  }

  togglePermission(id: string) {
    if (this.selectedPermissions.has(id)) {
      this.selectedPermissions.delete(id);
    } else {
      this.selectedPermissions.add(id);
    }
  }

  selectAllPermissions() {
    this.permissions.forEach((p) => this.selectedPermissions.add(p.id));
  }

  clearAllPermissions() {
    this.selectedPermissions.clear();
  }

  private buildForm(data?: Partial<ModuleResponseDto>): FormGroup {
    const isActive = data?.status === 'activ';
    return this.fb.group({
      name: [data?.name ?? '', Validators.required],
      description: [data?.description ?? ''],
      icon: [data?.icon ?? 'bi-grid', Validators.required],
      link: [data?.link ?? ''],
      isActive: [isActive],
      status: [isActive ? 'activ' : 'inact'],
    });
  }

  private handleError(response: any) {
    if (response?.errors && Array.isArray(response.errors)) {
      response.errors.forEach((err: any) => {
        const fieldName = err.name?.toLowerCase();
        if (fieldName) {
          if (fieldName === 'permission') {
            this.permissionError = err.description;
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
