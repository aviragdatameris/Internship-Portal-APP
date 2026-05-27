export enum UserRole {
  INTERN = 'INTERN',
  EMPLOYER = 'EMPLOYER',
  ADMIN = 'ADMIN',
}

export interface User {
  _id: string;
  email: string;
  fullName: string;
  role: UserRole;
}

export interface AuthTokens {
  accessToken: string;
}

export interface JwtPayload {
  sub: string;
  email: string;
  role: UserRole;
  exp: number;
  iat: number;
}
