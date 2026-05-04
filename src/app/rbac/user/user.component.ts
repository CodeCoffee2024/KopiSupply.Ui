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
import { ErrorHandlerService } from '../../shared/services/error-handler/error-handler.service';
import { NotificationService } from '../../shared/services/notification/notification.service';
import { RoleResponseDto } from '../role/dtos/role.dto';
import { RoleService } from '../role/services/role.service';
import { UserListingFilterDto, UserResponseDto } from './dtos/user.dto';
import { UserService } from './services/user.service';

@Component({
  selector: 'app-user',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    SortableHeaderComponent,
    PaginationComponent,
    StatusBadgePipe,
    LoadingComponent,
  ],
  templateUrl: './user.component.html',
  styleUrls: ['./user.component.scss'],
})
export class UserComponent implements OnInit {
  showModal = false;
  isEditMode = false;
  search = '';
  filterStatus = 'all';
  sort: SortState = { column: 'firstName', direction: 'asc' };
  editingId: string | null = null;
  loading = false;
  saving = false;
  formErrors: { [key: string]: string } = {};
  generalError = '';
  activeTab: 'details' | 'roles' = 'details';
  roleSearch = '';
  roleError = '';
  showPassword = false;

  form: FormGroup;
  users: UserResponseDto[] = [];
  roles: RoleResponseDto[] = [];
  selectedRoles = new Set<string>();
  totalCount = 0;
  pageNumber = 1;
  pageSize = 10;
  totalPages = 0;

  constructor(
    private fb: FormBuilder,
    private userService: UserService,
    private notificationService: NotificationService,
    private errorHandler: ErrorHandlerService,
    private roleService: RoleService,
  ) {
    this.form = this.buildForm();
  }

  ngOnInit() {
    this.loadUsers();
  }

  loadRoles(includedRoles: string[]) {
    const filter = new UserListingFilterDto();
    filter.status = 'activ';
    filter.includes = includedRoles.join(',');
    this.roleService.getRoles(filter).subscribe({
      next: (response) => {
        if (response) {
          const items = response.items;
          this.roles = Array.isArray(items[0]) ? items[0] : items;
        }
      },
      error: (err) => console.error('Failed to load roles', err),
    });
  }

  loadUsers(resetPage = false) {
    if (resetPage) this.pageNumber = 1;

    this.loading = true;

    const filter = new UserListingFilterDto();
    filter.search = this.search || undefined;
    filter.status = this.filterStatus !== 'all' ? this.filterStatus : undefined;
    filter.sortBy = this.sort.column ? this.sort.column : undefined;
    filter.sortDirection = this.sort.direction
      ? this.sort.direction
      : undefined;
    filter.pageNumber = this.pageNumber;
    filter.pageSize = this.pageSize;

    this.userService.getUsers(filter).subscribe({
      next: (response) => {
        if (response) {
          const items = response.items;
          this.users = Array.isArray(items[0]) ? items[0] : items;
          this.totalCount = response.totalCount;
          this.pageNumber = response.pageNumber;
          this.pageSize = response.pageSize;
          this.totalPages = response.totalPages;
        }
        this.loading = false;
      },
      error: (err) => {
        console.error('Failed to load users', err);
        this.loading = false;
      },
    });
  }

  get f() {
    return this.form.controls;
  }

  get filtered(): UserResponseDto[] {
    return this.users;
  }

  get filteredRoles(): RoleResponseDto[] {
    if (!this.roleSearch) return this.roles;
    const search = this.roleSearch.toLowerCase();
    return this.roles.filter((r) => r.name.toLowerCase().includes(search));
  }

  onSort(state: SortState) {
    this.sort = state;
    this.loadUsers(true);
  }

  onPageChange(page: number) {
    this.pageNumber = page;
    this.loadUsers();
  }

  onPageSizeChange(size: number) {
    this.pageSize = size;
    this.loadUsers(true);
  }

  openAdd() {
    this.form = this.buildForm();
    this.isEditMode = false;
    this.editingId = null;
    const cleared = this.errorHandler.clearErrors();
    this.formErrors = cleared.fieldErrors;
    this.generalError = cleared.generalError;
    this.roleError = cleared.specificErrors['role'] || '';
    this.activeTab = 'details';
    this.roleSearch = '';
    this.selectedRoles.clear();
    this.showPassword = false;
    this.showModal = true;
  }

  openEdit(u: UserResponseDto) {
    this.loadRoles(u.userRoles!.map((it) => it.id));
    this.isEditMode = true;
    this.editingId = u.id;
    this.form = this.buildForm({
      firstName: u.firstName,
      middleName: u.middleName || '',
      lastName: u.lastName,
      email: u.email,
      userName: u.userName,
      status: u.status,
    });
    const cleared = this.errorHandler.clearErrors();
    this.formErrors = cleared.fieldErrors;
    this.generalError = cleared.generalError;
    this.roleError = cleared.specificErrors['role'] || '';
    this.activeTab = 'details';
    this.roleSearch = '';
    this.selectedRoles.clear();
    this.showPassword = false;

    if (u.userRoles && u.userRoles.length > 0) {
      u.userRoles.forEach((r) => this.selectedRoles.add(r.id));
    }

    this.showModal = true;
  }

  save() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const formValue = this.form.getRawValue();
    const value: any = {
      firstName: formValue.firstName,
      middleName: formValue.middleName,
      lastName: formValue.lastName,
      email: formValue.email,
      userName: formValue.userName,
      status: formValue.isActive ? 'activ' : 'inact',
      roleIds: Array.from(this.selectedRoles),
    };

    if (!this.isEditMode || (this.isEditMode && formValue.password)) {
      value.password = formValue.password;
    }

    this.saving = true;
    const cleared = this.errorHandler.clearErrors();
    this.formErrors = cleared.fieldErrors;
    this.generalError = cleared.generalError;
    this.roleError = cleared.specificErrors['role'] || '';

    if (this.isEditMode && this.editingId !== null) {
      this.userService.updateUser(this.editingId, value).subscribe({
        next: (response) => {
          if (response.isSuccess) {
            this.saving = false;
            this.showModal = false;
            this.notificationService.success('User updated successfully!');
            this.loadUsers();
          } else {
            this.handleError(response);
            this.saving = false;
          }
        },
        error: (err) => {
          this.handleError(err.error);
          this.notificationService.error('Failed to update user');
          this.saving = false;
        },
      });
    } else {
      this.userService.createUser(value).subscribe({
        next: (response) => {
          if (response.isSuccess) {
            this.saving = false;
            this.showModal = false;
            this.notificationService.success('User created successfully!');
            this.loadUsers();
          } else {
            this.handleError(response);
            this.saving = false;
          }
        },
        error: (err) => {
          this.handleError(err.error);
          this.notificationService.error('Failed to create user');
          this.saving = false;
        },
      });
    }
  }

  delete(id: string) {
    this.loading = true;

    this.userService.deleteUser(id).subscribe({
      next: (response) => {
        if (response.isSuccess) {
          this.notificationService.success('User deleted successfully!');
          this.loadUsers();
        } else {
          this.notificationService.error('Failed to delete user');
          this.loading = false;
        }
      },
      error: (err) => {
        this.notificationService.error('Failed to delete user');
        this.loading = false;
      },
    });
  }

  private buildForm(data?: Partial<UserResponseDto>): FormGroup {
    const isActive = data?.status === 'activ';
    const form = this.fb.group(
      {
        firstName: [data?.firstName ?? '', Validators.required],
        middleName: [data?.middleName ?? ''],
        lastName: [data?.lastName ?? '', Validators.required],
        email: [data?.email ?? '', [Validators.required, Validators.email]],
        userName: [data?.userName ?? '', Validators.required],
        password: [
          '',
          this.isEditMode ? [] : [Validators.required, Validators.minLength(6)],
        ],
        retypePassword: ['', this.isEditMode ? [] : [Validators.required]],
        isActive: [isActive],
        status: [isActive ? 'activ' : 'inact'],
      },
      { validators: this.isEditMode ? null : this.passwordMatchValidator },
    );

    return form;
  }

  private passwordMatchValidator(form: FormGroup) {
    const password = form.get('password');
    const retypePassword = form.get('retypePassword');

    if (!password || !retypePassword) {
      return null;
    }

    if (retypePassword.value === '') {
      return null;
    }

    return password.value === retypePassword.value
      ? null
      : { passwordMismatch: true };
  }

  private handleError(response: any) {
    const result = this.errorHandler.handleApiError(response, ['role']);
    this.formErrors = result.fieldErrors;
    this.generalError = result.generalError;

    if (result.specificErrors['role']) {
      this.roleError = result.specificErrors['role'];
      this.activeTab = 'roles';
    }
  }

  toggleRole(roleId: string) {
    if (this.selectedRoles.has(roleId)) {
      this.selectedRoles.delete(roleId);
    } else {
      this.selectedRoles.add(roleId);
    }
  }

  isRoleSelected(roleId: string): boolean {
    return this.selectedRoles.has(roleId);
  }

  selectAllRoles() {
    this.filteredRoles.forEach((r) => this.selectedRoles.add(r.id));
  }

  deselectAllRoles() {
    this.filteredRoles.forEach((r) => this.selectedRoles.delete(r.id));
  }

  get selectedCount(): number {
    return this.selectedRoles.size;
  }

  togglePasswordVisibility() {
    this.showPassword = !this.showPassword;
  }
}
