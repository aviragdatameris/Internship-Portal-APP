import { ApiError } from '@/types/api';

export function getApiErrorMessage(err: unknown, fallback: string): string {
  if (typeof err !== 'object' || err === null) return fallback;
  const apiErr = err as ApiError;
  const msg = apiErr.message;
  if (Array.isArray(msg)) return msg.join(', ');
  if (typeof msg === 'string' && msg.trim()) return msg;
  if (typeof apiErr.statusCode === 'number') {
    return `${fallback} (HTTP ${apiErr.statusCode})`;
  }
  return fallback;
}
