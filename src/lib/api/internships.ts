import { apiFetch } from './client';
import { PaginatedResponse } from '@/types/api';
import { Internship } from '@/types/internship';
import { API_URL } from '@/lib/config';

export interface ListingFilters {
  page?: number;
  limit?: number;
  q?: string;
  location?: string;
}

export async function fetchRecentListings(limit = 8): Promise<Internship[]> {
  try {
    const res = await fetch(`${API_URL}/internships?limit=${limit}`);
    if (!res.ok) return [];
    const data: PaginatedResponse<Internship> = await res.json();
    return data.data ?? [];
  } catch {
    return [];
  }
}

export function fetchListings(filters: ListingFilters = {}) {
  const params = new URLSearchParams();
  if (filters.page) params.set('page', String(filters.page));
  if (filters.limit) params.set('limit', String(filters.limit));
  if (filters.q) params.set('q', filters.q);
  if (filters.location) params.set('location', filters.location);
  const qs = params.toString();
  return apiFetch<PaginatedResponse<Internship>>(`/internships${qs ? `?${qs}` : ''}`);
}
