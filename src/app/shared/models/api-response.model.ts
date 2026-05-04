export interface ApiError {
  name: string;
  description: string;
  statusCode: number;
}

export interface ApiResponse<T> {
  data: T;
  isSuccess: boolean;
  error: ApiError;
  errors: string[] | null;
}

export interface PagedData<T> {
  items: T[];
  totalCount: number;
  pageNumber: number;
  orderBy: string;
  pageSize: number;
  totalPages: number;
}

export type PagedApiResponse<T> = ApiResponse<PagedData<T>>;
