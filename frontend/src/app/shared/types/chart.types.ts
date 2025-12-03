export interface Chart {
  _id?: string;
  id?: string;
  name: string;
  birthDate: string | Date;
  birthTime: string;
  birthLocation: string;
  sunSign: string;
  moonSign: string;
  risingSign: string;
  isPublic: boolean;
  planets: {
    sun: { sign: string; degree: number };
    moon: { sign: string; degree: number };
    mercury: { sign: string; degree: number };
    venus: { sign: string; degree: number };
    mars: { sign: string; degree: number };
    jupiter: { sign: string; degree: number };
    saturn: { sign: string; degree: number };
    uranus: { sign: string; degree: number };
    neptune: { sign: string; degree: number };
    pluto: { sign: string; degree: number };
  };
  notes?: string;
  createdAt?: string;
  updatedAt?: string;
  formattedBirthDate?: string;
}

export interface ChartQueryParams {
  page?: number;
  limit?: number;
  sunSign?: string;
  isPublic?: boolean | string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface CalculateChartRequest {
  birthDate: string;
  birthTime: string;
  birthLocation: string;
  notes?: string;
  isPublic?: boolean;
  latitude?: number;
  longitude?: number;
  createdBy?: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
  errors?: Array<{ msg?: string; message?: string }>;
  count?: number;
  total?: number;
  page?: number;
  pages?: number;
  limit?: number;
}

export interface ChartFilters {
  sunSign: string;
  isPublic: string;
}

export interface ChartSorting {
  sortBy: string;
  sortOrder: 'asc' | 'desc';
}

export interface PaginationInfo {
  currentPage: number;
  totalPages: number;
  totalCount: number;
  pageLimit: number;
}

