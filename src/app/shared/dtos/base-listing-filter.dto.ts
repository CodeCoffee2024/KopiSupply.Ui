export abstract class BaseListingFilterDto {
  search?: string;
  status?: string;
  pageNumber?: number;
  pageSize?: number;
  includes: string;
  orderBy?: string;

  toParams(): Record<string, string> {
    const params: Record<string, string> = {};

    // Automatically include all properties with values
    Object.keys(this).forEach((key) => {
      const value = (this as any)[key];
      if (value !== undefined && value !== null && value !== '') {
        params[key] = String(value);
      }
    });

    return params;
  }
}
