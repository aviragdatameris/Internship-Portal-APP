import { UserRole } from '@/types/user';

export const dashboardPath: Record<UserRole, string> = {
  [UserRole.INTERN]: '/internships',
  [UserRole.EMPLOYER]: '/employer/dashboard',
  [UserRole.ADMIN]: '/admin/dashboard',
};

export function roleFromAccessToken(accessToken: string): UserRole {
  const payload = JSON.parse(atob(accessToken.split('.')[1])) as { role?: string };
  if (payload.role === UserRole.EMPLOYER) return UserRole.EMPLOYER;
  if (payload.role === UserRole.ADMIN) return UserRole.ADMIN;
  return UserRole.INTERN;
}
