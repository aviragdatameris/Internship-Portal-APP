export interface ApiError {
  statusCode?: number;
  message?: string | string[];
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
}
