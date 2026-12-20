export type { SafeUser, UserRole, UserStatus } from "@/lib/auth/types";

export type PaginationMeta = {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
};

export type PaginatedResult<T> = {
  data: T[];
  meta: PaginationMeta;
};

export type CreateUserPayload = {
  firstName: string;
  lastName: string;
  email: string;
  roles: UserRole[];
};
