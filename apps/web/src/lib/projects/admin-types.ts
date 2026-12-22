export type AdminProjectRow = {
  id: number;
  title: string;
  year: number;
  isPublic: boolean;
  status: string;
  creator: { id: string; firstName: string; lastName: string };
};

export type PaginatedAdminProjects = {
  data: AdminProjectRow[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
  };
};