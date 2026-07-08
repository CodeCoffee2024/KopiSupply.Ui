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
import { NotificationService } from '../shared/services/notification/notification.service';
import { ErrorHandlerService } from '../shared/services/error-handler/error-handler.service';
import { ProductListingFilterDto, ProductResponseDto } from './dtos/product.dto';
import { ProductService } from './services/product.service';
import { UnitService } from '../unit/services/unit.service';
import { UnitResponseDto } from '../unit/dtos/unit.dto';
import { ProductCategoryService } from '../product-category/services/product-category.service';
import { ProductCategoryResponseDto } from '../product-category/dtos/product-category.dto';

@Component({
  selector: 'app-product',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    SortableHeaderComponent,
    PaginationComponent,
    StatusBadgePipe,
    LoadingComponent,
  ],
  templateUrl: './product.component.html',
  styleUrls: ['./product.component.scss'],
})
export class ProductComponent implements OnInit {
  showModal = false;
  isEditMode = false;
  search = '';
  filterStatus = 'all';
  filterUnitId = 'all';
  filterCategoryId = 'all';
  sort: SortState = { column: 'name', direction: 'asc' };
  editingId: string | null = null;
  loading = false;
  saving = false;
  formErrors: { [key: string]: string } = {};
  generalError = '';

  form: FormGroup;
  products: ProductResponseDto[] = [];
  units: UnitResponseDto[] = [];
  categories: ProductCategoryResponseDto[] = [];
  totalCount = 0;
  pageNumber = 1;
  pageSize = 10;
  totalPages = 0;

  constructor(
    private fb: FormBuilder,
    private productService: ProductService,
    private unitService: UnitService,
    private productCategoryService: ProductCategoryService,
    private notificationService: NotificationService,
    private errorHandler: ErrorHandlerService
  ) {
    this.form = this.buildForm();
  }

  ngOnInit() {
    this.loadProducts();
    this.loadUnits();
    this.loadCategories();
  }

  loadProducts(resetPage = false) {
    if (resetPage) this.pageNumber = 1;

    this.loading = true;

    const filter = new ProductListingFilterDto();
    filter.search = this.search || undefined;
    filter.status = this.filterStatus !== 'all' ? this.filterStatus : undefined;
    filter.unitId = this.filterUnitId !== 'all' ? this.filterUnitId : undefined;
    filter.productCategoryId = this.filterCategoryId !== 'all' ? this.filterCategoryId : undefined;
    filter.sortBy = this.sort.column ? this.sort.column : undefined;
    filter.sortDirection = this.sort.direction ? this.sort.direction : undefined;
    filter.pageNumber = this.pageNumber;
    filter.pageSize = this.pageSize;

    this.productService.getProducts(filter).subscribe({
      next: (response) => {
        if (response) {
          const items = response.items;
          this.products = Array.isArray(items[0]) ? items[0] : items;
          this.totalCount = response.totalCount;
          this.pageNumber = response.pageNumber;
          this.pageSize = response.pageSize;
          this.totalPages = response.totalPages;
        }
        this.loading = false;
      },
      error: (err) => {
        console.error('Failed to load products', err);
        this.loading = false;
      },
    });
  }

  loadUnits() {
    this.unitService.getUnits().subscribe({
      next: (response) => {
        if (response) {
          const items = response.items;
          this.units = Array.isArray(items[0]) ? items[0] : items;
        }
      },
      error: (err) => console.error('Failed to load units', err),
    });
  }

  loadCategories() {
    this.productCategoryService.getProductCategories().subscribe({
      next: (response) => {
        if (response) {
          const items = response.items;
          this.categories = Array.isArray(items[0]) ? items[0] : items;
        }
      },
      error: (err) => console.error('Failed to load categories', err),
    });
  }

  get f() {
    return this.form.controls;
  }

  get filtered(): ProductResponseDto[] {
    return this.products;
  }

  onSort(state: SortState) {
    this.sort = state;
    this.loadProducts(true);
  }

  onPageChange(page: number) {
    this.pageNumber = page;
    this.loadProducts();
  }

  onPageSizeChange(size: number) {
    this.pageSize = size;
    this.loadProducts(true);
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

  openEdit(p: ProductResponseDto) {
    this.isEditMode = true;
    this.editingId = p.id;
    this.form = this.buildForm({
      name: p.name,
      price: p.price,
      reorderPoint: p.reorderPoint,
      quantity: p.quantity,
      unitId: p.unitId,
      productCategoryId: p.productCategoryId,
      remarks: p.remarks || '',
      status: p.status,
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
      price: parseFloat(formValue.price),
      reorderPoint: parseInt(formValue.reorderPoint),
      quantity: parseInt(formValue.quantity),
      unitId: formValue.unitId,
      productCategoryId: formValue.productCategoryId,
      remarks: formValue.remarks,
      status: formValue.isActive ? 'activ' : 'inact',
    };

    this.saving = true;
    const cleared = this.errorHandler.clearErrors();
    this.formErrors = cleared.fieldErrors;
    this.generalError = cleared.generalError;

    if (this.isEditMode && this.editingId !== null) {
      this.productService.updateProduct(this.editingId, value).subscribe({
        next: (response) => {
          if (response.isSuccess) {
            this.saving = false;
            this.showModal = false;
            this.notificationService.success('Product updated successfully!');
            this.loadProducts();
          } else {
            this.handleError(response);
            this.saving = false;
          }
        },
        error: (err) => {
          this.handleError(err.error);
          this.notificationService.error('Failed to update product');
          this.saving = false;
        },
      });
    } else {
      this.productService.createProduct(value).subscribe({
        next: (response) => {
          if (response.isSuccess) {
            this.saving = false;
            this.showModal = false;
            this.notificationService.success('Product created successfully!');
            this.loadProducts();
          } else {
            this.handleError(response);
            this.saving = false;
          }
        },
        error: (err) => {
          this.handleError(err.error);
          this.notificationService.error('Failed to create product');
          this.saving = false;
        },
      });
    }
  }

  delete(id: string) {
    this.loading = true;

    this.productService.deleteProduct(id).subscribe({
      next: (response) => {
        if (response.isSuccess) {
          this.notificationService.success('Product deleted successfully!');
          this.loadProducts();
        } else {
          this.notificationService.error('Failed to delete product');
          this.loading = false;
        }
      },
      error: (err) => {
        this.notificationService.error('Failed to delete product');
        this.loading = false;
      },
    });
  }

  private buildForm(data?: Partial<ProductResponseDto>): FormGroup {
    const isActive = data?.status === 'activ';
    return this.fb.group({
      name: [data?.name ?? '', Validators.required],
      price: [data?.price ?? '', [Validators.required, Validators.min(0)]],
      reorderPoint: [data?.reorderPoint ?? '', [Validators.required, Validators.min(0)]],
      quantity: [data?.quantity ?? '', [Validators.required, Validators.min(0)]],
      unitId: [data?.unitId ?? '', Validators.required],
      productCategoryId: [data?.productCategoryId ?? '', Validators.required],
      remarks: [data?.remarks ?? ''],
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
