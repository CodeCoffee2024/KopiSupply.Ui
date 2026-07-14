import { CommonModule } from '@angular/common';
import { Component, HostListener, OnInit } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { ProductCategoryResponseDto } from '../product-category/dtos/product-category.dto';
import { ProductCategoryService } from '../product-category/services/product-category.service';
import { LoadingComponent } from '../shared/components/loading/loading.component';
import { PaginationComponent } from '../shared/components/pagination/pagination.component';
import { SortableHeaderComponent } from '../shared/components/sortable-header/sortable-header.component';
import { SortState } from '../shared/models/sort.model';
import { StatusBadgePipe } from '../shared/pipes/status-badge.pipe';
import { ErrorHandlerService } from '../shared/services/error-handler/error-handler.service';
import { NotificationService } from '../shared/services/notification/notification.service';
import { UnitResponseDto } from '../unit/dtos/unit.dto';
import { UnitService } from '../unit/services/unit.service';
import {
  ProductListingFilterDto,
  ProductResponseDto,
} from './dtos/product.dto';
import { ProductService } from './services/product.service';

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
  filterUnitIds = new Set<string>();
  filterCategoryIds = new Set<string>();
  categorySearch = '';
  unitSearch = '';
  showUnitDropdown = false;
  showCategoryDropdown = false;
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
    private errorHandler: ErrorHandlerService,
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
    filter.unitIds = this.filterUnitIds.size
      ? [...this.filterUnitIds].join(',')
      : undefined;
    filter.productCategoryIds = this.filterCategoryIds.size
      ? [...this.filterCategoryIds].join(',')
      : undefined;
    filter.sortBy = this.sort.column ? this.sort.column : undefined;
    filter.sortDirection = this.sort.direction
      ? this.sort.direction
      : undefined;
    filter.pageNumber = this.pageNumber;
    filter.pageSize = this.pageSize;

    this.productService.getProducts(filter).subscribe({
      next: (response) => {
        if (response) {
          const items = response.items;
          this.products = Array.isArray(items[0]) ? items[0] : items;
          console.log(this.products);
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

  get filteredCategoryOptions() {
    if (!this.categorySearch) return this.categories;
    const s = this.categorySearch.toLowerCase();
    return this.categories.filter((c) => c.name.toLowerCase().includes(s));
  }

  get filteredUnitOptions() {
    if (!this.unitSearch) return this.units;
    const s = this.unitSearch.toLowerCase();
    return this.units.filter((u) => u.name.toLowerCase().includes(s));
  }

  @HostListener('document:click')
  onDocumentClick() {
    this.showUnitDropdown = false;
    this.showCategoryDropdown = false;
  }

  toggleUnitFilter(id: string) {
    this.filterUnitIds.has(id)
      ? this.filterUnitIds.delete(id)
      : this.filterUnitIds.add(id);
    this.loadProducts(true);
  }

  toggleCategoryFilter(id: string) {
    this.filterCategoryIds.has(id)
      ? this.filterCategoryIds.delete(id)
      : this.filterCategoryIds.add(id);
    this.loadProducts(true);
  }

  clearUnitFilter() {
    this.filterUnitIds.clear();
    this.loadProducts(true);
  }

  clearCategoryFilter() {
    this.filterCategoryIds.clear();
    this.loadProducts(true);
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
      description: p.description || '',
      price: p.price,
      reorderPoint: p.reorderPoint,
      quantity: p.quantity,
      unitId: p.unit.id,
      productCategoryId: p.productCategory.id,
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
      description: formValue.description,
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

  private buildForm(data?: {
    name?: string;
    description?: string;
    price?: number;
    reorderPoint?: number;
    quantity?: number;
    unitId?: string;
    productCategoryId?: string;
    remarks?: string;
    status?: string;
  }): FormGroup {
    const isActive = data?.status === 'activ';
    return this.fb.group({
      name: [data?.name ?? '', Validators.required],
      description: [data?.description ?? ''],
      price: [data?.price ?? '', [Validators.required, Validators.min(0)]],
      reorderPoint: [
        data?.reorderPoint ?? '',
        [Validators.required, Validators.min(0)],
      ],
      quantity: [
        data?.quantity ?? '',
        [Validators.required, Validators.min(0)],
      ],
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
