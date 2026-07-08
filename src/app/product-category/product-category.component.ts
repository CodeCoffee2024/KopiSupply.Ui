import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { LoadingComponent } from '../shared/components/loading/loading.component';
import { PaginationComponent } from '../shared/components/pagination/pagination.component';
import { SortableHeaderComponent } from '../shared/components/sortable-header/sortable-header.component';
import { SortState } from '../shared/models/sort.model';
import { StatusBadgePipe } from '../shared/pipes/status-badge.pipe';
import { ErrorHandlerService } from '../shared/services/error-handler/error-handler.service';
import { NotificationService } from '../shared/services/notification/notification.service';
import {
  ProductCategoryListingFilterDto,
  ProductCategoryResponseDto,
} from './dtos/product-category.dto';
import { ProductCategoryService } from './services/product-category.service';

@Component({
  selector: 'app-product-category',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    SortableHeaderComponent,
    PaginationComponent,
    StatusBadgePipe,
    LoadingComponent,
  ],
  templateUrl: './product-category.component.html',
  styleUrls: ['./product-category.component.scss'],
})
export class ProductCategoryComponent implements OnInit {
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
  categories: ProductCategoryResponseDto[] = [];
  totalCount = 0;
  pageNumber = 1;
  pageSize = 10;
  totalPages = 0;

  constructor(
    private fb: FormBuilder,
    private productCategoryService: ProductCategoryService,
    private notificationService: NotificationService,
    private errorHandler: ErrorHandlerService,
  ) {
    this.form = this.buildForm();
  }

  ngOnInit() {
    this.loadCategories();
  }

  loadCategories(resetPage = false) {
    if (resetPage) this.pageNumber = 1;

    this.loading = true;

    const filter = new ProductCategoryListingFilterDto();
    filter.search = this.search || undefined;
    filter.status = this.filterStatus !== 'all' ? this.filterStatus : undefined;
    filter.sortBy = this.sort.column ? this.sort.column : undefined;
    filter.sortDirection = this.sort.direction
      ? this.sort.direction
      : undefined;
    filter.pageNumber = this.pageNumber;
    filter.pageSize = this.pageSize;

    this.productCategoryService.getProductCategories(filter).subscribe({
      next: (response) => {
        if (response) {
          const items = response.items;
          this.categories = Array.isArray(items[0]) ? items[0] : items;
          this.totalCount = response.totalCount;
          this.pageNumber = response.pageNumber;
          this.pageSize = response.pageSize;
          this.totalPages = response.totalPages;
        }
        this.loading = false;
      },
      error: (err) => {
        console.error('Failed to load categories', err);
        this.loading = false;
      },
    });
  }

  get f() {
    return this.form.controls;
  }

  get filtered(): ProductCategoryResponseDto[] {
    return this.categories;
  }

  onSort(state: SortState) {
    this.sort = state;
    this.loadCategories(true);
  }

  onPageChange(page: number) {
    this.pageNumber = page;
    this.loadCategories();
  }

  onPageSizeChange(size: number) {
    this.pageSize = size;
    this.loadCategories(true);
  }

  openAdd() {
    this.isEditMode = false;
    this.editingId = null;
    this.form = this.buildForm();
    const cleared = this.errorHandler.clearErrors();
    this.formErrors = cleared.fieldErrors;
    this.generalError = cleared.generalError;
    this.showModal = true;
  }

  openEdit(c: ProductCategoryResponseDto) {
    this.isEditMode = true;
    this.editingId = c.id;
    this.form = this.buildForm({
      name: c.name,
      description: c.description || '',
      status: c.status,
    });
    const cleared = this.errorHandler.clearErrors();
    this.formErrors = cleared.fieldErrors;
    this.generalError = cleared.generalError;
    this.showModal = true;
  }

  save() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const formValue = this.form.getRawValue();
    const value = {
      name: formValue.name,
      description: formValue.description,
      status: formValue.isActive ? 'activ' : 'inact',
    };

    this.saving = true;
    const cleared = this.errorHandler.clearErrors();
    this.formErrors = cleared.fieldErrors;
    this.generalError = cleared.generalError;

    if (this.isEditMode && this.editingId !== null) {
      this.productCategoryService
        .updateProductCategory(this.editingId, value)
        .subscribe({
          next: (response) => {
            if (response.isSuccess) {
              this.saving = false;
              this.showModal = false;
              this.notificationService.success(
                'Category updated successfully!',
              );
              this.loadCategories();
            } else {
              this.handleError(response);
              this.saving = false;
            }
          },
          error: (err) => {
            this.handleError(err.error);
            this.notificationService.error('Failed to update category');
            this.saving = false;
          },
        });
    } else {
      this.productCategoryService.createProductCategory(value).subscribe({
        next: (response) => {
          if (response.isSuccess) {
            this.saving = false;
            this.showModal = false;
            this.notificationService.success('Category created successfully!');
            this.loadCategories();
          } else {
            this.handleError(response);
            this.saving = false;
          }
        },
        error: (err) => {
          this.handleError(err.error);
          this.notificationService.error('Failed to create category');
          this.saving = false;
        },
      });
    }
  }

  delete(id: string) {
    this.loading = true;

    this.productCategoryService.deleteProductCategory(id).subscribe({
      next: (response) => {
        if (response.isSuccess) {
          this.notificationService.success('Category deleted successfully!');
          this.loadCategories();
        } else {
          this.notificationService.error('Failed to delete category');
          this.loading = false;
        }
      },
      error: (err) => {
        this.notificationService.error('Failed to delete category');
        this.loading = false;
      },
    });
  }

  private buildForm(data?: Partial<ProductCategoryResponseDto>): FormGroup {
    const isActive = data?.status === 'activ';
    return this.fb.group({
      name: [data?.name ?? '', Validators.required],
      description: [data?.description ?? '', Validators.required],
      isActive: [isActive],
      status: [isActive ? 'activ' : 'inact'],
    });
  }

  private handleError(response: any) {
    const result = this.errorHandler.handleApiError(response);
    this.formErrors = result.fieldErrors;
    this.generalError = result.generalError;
  }
}
