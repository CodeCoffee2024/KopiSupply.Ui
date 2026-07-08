import { CommonModule } from '@angular/common';
import { Component, OnInit, ViewChild } from '@angular/core';
import { forkJoin } from 'rxjs';
import { LoadingComponent } from '../shared/components/loading/loading.component';
import { PaginationComponent } from '../shared/components/pagination/pagination.component';
import { SortableHeaderComponent } from '../shared/components/sortable-header/sortable-header.component';
import { SortState } from '../shared/models/sort.model';
import { StatusBadgePipe } from '../shared/pipes/status-badge.pipe';
import { ErrorHandlerService } from '../shared/services/error-handler/error-handler.service';
import { NotificationService } from '../shared/services/notification/notification.service';
import { UnitConversionModalComponent } from './components/unit-conversion-modal/unit-conversion-modal.component';
import { UnitFormModalComponent } from './components/unit-form-modal/unit-form-modal.component';
import {
  UnitConversionListingFilterDto,
  UnitListingFilterDto,
  UnitResponseDto,
} from './dtos/unit.dto';
import { UnitConversionService } from './services/unit-conversion.service';
import { UnitService } from './services/unit.service';

@Component({
  selector: 'app-unit',
  standalone: true,
  imports: [
    CommonModule,
    SortableHeaderComponent,
    PaginationComponent,
    StatusBadgePipe,
    LoadingComponent,
    UnitFormModalComponent,
    UnitConversionModalComponent,
  ],
  templateUrl: './unit.component.html',
  styleUrls: ['./unit.component.scss'],
})
export class UnitComponent implements OnInit {
  @ViewChild(UnitConversionModalComponent) conversionModal?: UnitConversionModalComponent;
  
  showFormModal = false;
  showConversionModal = false;
  isEditMode = false;
  search = '';
  filterStatus = 'all';
  sort: SortState = { column: 'name', direction: 'asc' };
  sortUnitConversion: SortState = { column: 'createdOn', direction: 'asc' };
  editingId: string | null = null;
  editingUnit?: UnitResponseDto;
  loading = false;
  saving = false;
  loadingConversions = false;
  savingConversion = false;
  formErrors: { [key: string]: string } = {};
  generalError = '';
  conversionError = '';

  units: UnitResponseDto[] = [];
  conversions: any[] = [];
  totalCount = 0;
  pageNumber = 1;
  pageSize = 10;
  totalPages = 0;

  constructor(
    private unitService: UnitService,
    private unitConversionService: UnitConversionService,
    private notificationService: NotificationService,
    private errorHandler: ErrorHandlerService,
  ) {}

  ngOnInit() {
    this.loadUnits();
  }

  loadUnits(resetPage = false) {
    if (resetPage) this.pageNumber = 1;

    this.loading = true;

    const filter = new UnitListingFilterDto();
    filter.search = this.search || undefined;
    filter.status = this.filterStatus !== 'all' ? this.filterStatus : undefined;
    filter.sortBy = this.sort.column ? this.sort.column : undefined;
    filter.sortDirection = this.sort.direction
      ? this.sort.direction
      : undefined;
    filter.pageNumber = this.pageNumber;
    filter.pageSize = this.pageSize;

    this.unitService.getUnits(filter).subscribe({
      next: (response) => {
        if (response) {
          const items = response.items;
          this.units = Array.isArray(items[0]) ? items[0] : items;
          this.totalCount = response.totalCount;
          this.pageNumber = response.pageNumber;
          this.pageSize = response.pageSize;
          this.totalPages = response.totalPages;
        }
        this.loading = false;
      },
      error: (err) => {
        console.error('Failed to load units', err);
        this.loading = false;
      },
    });
  }

  get filtered(): UnitResponseDto[] {
    return this.units;
  }

  get availableUnits(): UnitResponseDto[] {
    const existingToUnitIds = this.conversions
      .filter(c => c.id !== this.conversionModal?.editingConversionId)
      .map(c => c.unitToId);
    return this.units.filter((u) => u.id !== this.editingId && !existingToUnitIds.includes(u.id));
  }

  get currentUnit(): UnitResponseDto | undefined {
    return this.units.find((u) => u.id === this.editingId);
  }

  onSort(state: SortState) {
    this.sort = state;
    this.loadUnits(true);
  }

  onPageChange(page: number) {
    this.pageNumber = page;
    this.loadUnits();
  }

  onPageSizeChange(size: number) {
    this.pageSize = size;
    this.loadUnits(true);
  }

  openAdd() {
    this.isEditMode = false;
    this.editingId = null;
    this.editingUnit = undefined;
    this.conversions = [];
    const cleared = this.errorHandler.clearErrors();
    this.formErrors = cleared.fieldErrors;
    this.generalError = cleared.generalError;
    this.conversionError = cleared.specificErrors['conversion'] || '';
    this.showFormModal = true;
  }

  openEdit(u: UnitResponseDto) {
    this.isEditMode = true;
    this.editingId = u.id;
    this.editingUnit = u;
    const cleared = this.errorHandler.clearErrors();
    this.formErrors = cleared.fieldErrors;
    this.generalError = cleared.generalError;
    this.showFormModal = true;
  }

  openConversions(u: UnitResponseDto) {
    this.editingId = u.id;
    this.editingUnit = u;
    this.conversions = [];
    const cleared = this.errorHandler.clearErrors();
    this.conversionError = cleared.specificErrors['conversion'] || '';
    this.showConversionModal = true;
    this.loadUnitDetails();
  }

  closeFormModal() {
    this.showFormModal = false;
  }

  closeConversionModal() {
    this.showConversionModal = false;
  }

  save(data: any) {
    this.saving = true;
    const cleared = this.errorHandler.clearErrors();
    this.formErrors = cleared.fieldErrors;
    this.generalError = cleared.generalError;

    if (this.isEditMode && this.editingId !== null) {
      this.unitService.updateUnit(this.editingId, data).subscribe({
        next: (response) => {
          if (response.isSuccess) {
            this.saving = false;
            this.showFormModal = false;
            this.notificationService.success('Unit updated successfully!');
            this.loadUnits();
          } else {
            this.handleError(response);
            this.saving = false;
          }
        },
        error: (err) => {
          this.handleError(err.error);
          this.notificationService.error('Failed to update unit');
          this.saving = false;
        },
      });
    } else {
      this.unitService.createUnit(data).subscribe({
        next: (response) => {
          if (response.isSuccess) {
            this.saving = false;
            this.showFormModal = false;
            this.notificationService.success('Unit created successfully!');
            this.loadUnits();
          } else {
            this.handleError(response);
            this.saving = false;
          }
        },
        error: (err) => {
          this.handleError(err.error);
          this.notificationService.error('Failed to create unit');
          this.saving = false;
        },
      });
    }
  }

  delete(id: string) {
    this.loading = true;

    this.unitService.deleteUnit(id).subscribe({
      next: (response) => {
        if (response.isSuccess) {
          this.notificationService.success('Unit deleted successfully!');
          this.loadUnits();
        } else {
          this.notificationService.error('Failed to delete unit');
          this.loading = false;
        }
      },
      error: (err) => {
        this.notificationService.error('Failed to delete unit');
        this.loading = false;
      },
    });
  }

  addConversion(data: any) {
    this.savingConversion = true;
    this.unitConversionService.createConversion(data).subscribe({
      next: (response) => {
        if (response.isSuccess) {
          this.notificationService.success('Conversion added successfully!');
          this.conversionModal?.resetForm();
          this.loadUnitDetails();
        } else {
          this.handleError(response);
        }
        this.savingConversion = false;
      },
      error: (err) => {
        this.handleError(err.error);
        this.notificationService.error('Failed to add conversion');
        this.savingConversion = false;
      },
    });
  }

  updateConversion(event: { id: string, data: any }) {
    this.savingConversion = true;
    this.unitConversionService
      .updateConversion(event.id, event.data)
      .subscribe({
        next: (response) => {
          if (response.isSuccess) {
            this.notificationService.success(
              'Conversion updated successfully!',
            );
            this.conversionModal?.resetForm();
            this.loadUnitDetails();
          } else {
            this.handleError(response);
          }
          this.savingConversion = false;
        },
        error: (err) => {
          this.handleError(err.error);
          this.notificationService.error('Failed to update conversion');
          this.savingConversion = false;
        },
      });
  }

  deleteConversion(id: string) {
    this.loadingConversions = true;
    this.unitConversionService.deleteConversion(id).subscribe({
      next: (response) => {
        if (response.isSuccess) {
          this.notificationService.success('Conversion deleted successfully!');
          this.loadUnitDetails();
        } else {
          this.notificationService.error('Failed to delete conversion');
          this.loadingConversions = false;
        }
      },
      error: (err) => {
        this.notificationService.error('Failed to delete conversion');
        this.loadingConversions = false;
      },
    });
  }

  private loadUnitDetails() {
    if (this.editingId) {
      this.loadingConversions = true;
      const filter = new UnitConversionListingFilterDto();
      filter.search = this.search || undefined;
      filter.status =
        this.filterStatus !== 'all' ? this.filterStatus : undefined;
      filter.sortBy = this.sortUnitConversion.column
        ? this.sortUnitConversion.column
        : undefined;
      filter.sortDirection = this.sortUnitConversion.direction
        ? this.sortUnitConversion.direction
        : undefined;
      filter.pageNumber = this.pageNumber;
      filter.pageSize = this.pageSize;
      filter.unitFromId = this.editingId;
      forkJoin({
        unit: this.unitService.getUnitById(this.editingId),
        conversions: this.unitConversionService.getUnitConversions(filter),
      }).subscribe({
        next: (response) => {
          if (response.conversions && response.conversions.items) {
            const items = response.conversions.items;
            const convArray = Array.isArray(items[0]) ? items[0] : items;
            this.conversions = convArray.map((c: any) => ({
              id: c.id,
              unitFromId: c.unitFrom.id,
              unitFromName: c.unitFrom.name,
              unitFromAbbreviation: c.unitFrom.abbreviation,
              unitToId: c.unitTo.id,
              unitToName: c.unitTo.name,
              unitToAbbreviation: c.unitTo.abbreviation,
              factor: c.factor,
              remarks: c.remarks
            }));
          } else if (
            response.unit.isSuccess &&
            response.unit.data?.conversions
          ) {
            this.conversions = response.unit.data.conversions;
          } else {
            this.conversions = [];
          }
          this.loadingConversions = false;
        },
        error: (err) => {
          console.error('Failed to load unit details', err);
          this.loadingConversions = false;
        },
      });
    }
  }

  private handleError(response: any) {
    const result = this.errorHandler.handleApiError(response, ['conversion']);
    this.formErrors = result.fieldErrors;
    this.generalError = result.generalError;

    if (result.specificErrors['conversion']) {
      this.conversionError = result.specificErrors['conversion'];
    }
  }
}
