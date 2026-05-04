import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { LoadingComponent } from '../../shared/components/loading/loading.component';
import { PaginationComponent } from '../../shared/components/pagination/pagination.component';
import { SortableHeaderComponent } from '../../shared/components/sortable-header/sortable-header.component';
import { SortState } from '../../shared/models/sort.model';
import { StatusBadgePipe } from '../../shared/pipes/status-badge.pipe';
import { NotificationService } from '../../shared/services/notification/notification.service';
import { ConfirmationService } from '../../shared/services/confirmation/confirmation.service';
import { PermissionListingFilterDto, PermissionResponseDto } from './dtos/permission.dto';
import { PermissionService } from './services/permission.service';
import { PermissionFormModalComponent } from './components/permission-form-modal.component';

@Component({
  selector: 'app-permission',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    SortableHeaderComponent,
    PaginationComponent,
    StatusBadgePipe,
    LoadingComponent,
    PermissionFormModalComponent,
  ],
  templateUrl: './permission.component.html',
  styleUrls: ['./permission.component.scss'],
})
export class PermissionComponent implements OnInit {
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

  form: FormGroup;
  permissions: PermissionResponseDto[] = [];
  totalCount = 0;
  pageNumber = 1;
  pageSize = 10;
  totalPages = 0;

  constructor(
    private fb: FormBuilder,
    private permissionService: PermissionService,
    private notificationService: NotificationService,
    private confirmationService: ConfirmationService
  ) {
    this.form = this.buildForm();
  }

  ngOnInit() {
    this.loadPermissions();
  }

  loadPermissions(resetPage = false) {
    if (resetPage) this.pageNumber = 1;

    this.loading = true;

    const filter = new PermissionListingFilterDto();
    filter.search = this.search || undefined;
    filter.status = this.filterStatus !== 'all' ? this.filterStatus : undefined;
    filter.sortBy = this.sort.column ? this.sort.column : undefined;
    filter.sortDirection = this.sort.direction ? this.sort.direction : undefined;
    filter.pageNumber = this.pageNumber;
    filter.pageSize = this.pageSize;

    this.permissionService.getPermissions(filter).subscribe({
      next: (response) => {
        if (response) {
          const items = response.items;
          this.permissions = Array.isArray(items[0]) ? items[0] : items;
          this.totalCount = response.totalCount;
          this.pageNumber = response.pageNumber;
          this.pageSize = response.pageSize;
          this.totalPages = response.totalPages;
        }
        this.loading = false;
      },
      error: (err) => {
        console.error('Failed to load permissions', err);
        this.loading = false;
      },
    });
  }

  get f() {
    return this.form.controls;
  }

  get filtered(): PermissionResponseDto[] {
    return this.permissions;
  }

  onSort(state: SortState) {
    this.sort = state;
    this.loadPermissions(true);
  }

  onPageChange(page: number) {
    this.pageNumber = page;
    this.loadPermissions();
  }

  onPageSizeChange(size: number) {
    this.pageSize = size;
    this.loadPermissions(true);
  }

  openAdd() {
    this.form = this.buildForm();
    this.isEditMode = false;
    this.editingId = null;
    this.formErrors = {};
    this.generalError = '';
    this.showModal = true;
  }

  openEdit(p: PermissionResponseDto) {
    this.form = this.buildForm({
      name: p.name,
      description: p.description || '',
      status: p.status,
    });
    this.isEditMode = true;
    this.editingId = p.id;
    this.formErrors = {};
    this.generalError = '';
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
    };
    delete value.isActive;

    this.saving = true;
    this.formErrors = {};
    this.generalError = '';

    if (this.isEditMode && this.editingId !== null) {
      this.permissionService.updatePermission(this.editingId, value).subscribe({
        next: (response) => {
          if (response.isSuccess) {
            this.saving = false;
            this.showModal = false;
            this.notificationService.success('Permission updated successfully!');
            this.loadPermissions();
          } else {
            this.handleError(response);
            this.saving = false;
          }
        },
        error: (err) => {
          this.handleError(err.error);
          this.notificationService.error('Failed to update permission');
          this.saving = false;
        },
      });
    } else {
      this.permissionService.createPermission(value).subscribe({
        next: (response) => {
          if (response.isSuccess) {
            this.saving = false;
            this.showModal = false;
            this.notificationService.success('Permission created successfully!');
            this.loadPermissions();
          } else {
            this.handleError(response);
            this.saving = false;
          }
        },
        error: (err) => {
          this.handleError(err.error);
          this.notificationService.error('Failed to create permission');
          this.saving = false;
        },
      });
    }
  }

  confirmDelete(id: string, name: string) {
    this.confirmationService.confirm({
      title: 'Delete Permission',
      message: `Are you sure you want to delete "${name}"? This action cannot be undone.`,
      confirmText: 'Delete',
      cancelText: 'Cancel',
      type: 'danger'
    }).subscribe(confirmed => {
      if (confirmed) {
        this.delete(id);
      }
    });
  }

  delete(id: string) {
    this.loading = true;

    this.permissionService.deletePermission(id).subscribe({
      next: (response) => {
        if (response.isSuccess) {
          this.notificationService.success('Permission deleted successfully!');
          this.loadPermissions();
        } else {
          this.notificationService.error('Failed to delete permission');
          this.loading = false;
        }
      },
      error: (err) => {
        this.notificationService.error('Failed to delete permission');
        this.loading = false;
      },
    });
  }

  private buildForm(data?: Partial<PermissionResponseDto>): FormGroup {
    const isActive = data?.status === 'activ';
    return this.fb.group({
      name: [data?.name ?? '', Validators.required],
      description: [data?.description ?? ''],
      isActive: [isActive],
      status: [isActive ? 'activ' : 'inact'],
    });
  }

  private handleError(response: any) {
    if (response?.errors && Array.isArray(response.errors)) {
      response.errors.forEach((err: any) => {
        const fieldName = err.name?.toLowerCase();
        if (fieldName) {
          this.formErrors[fieldName] = err.description;
        }
      });
    }
    if (response?.error?.description) {
      this.generalError = response.error.description;
    }
  }
}
