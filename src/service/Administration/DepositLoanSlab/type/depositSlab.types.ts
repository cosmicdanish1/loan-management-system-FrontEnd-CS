// types/depositSlab.types.ts

// types/depositSlab.types.ts
import type { ISlabDetail, DepositType } from '../interface/depositSlab.interface';

export type SlabDetailInput = Partial<ISlabDetail>;

export type SlabDetailFormData = Omit<ISlabDetail, 'srNo'>;

export type DepositTypeChangeHandler = (type: DepositType) => void;

export type SlabDetailsUpdateHandler = (details: ISlabDetail[]) => void;

export type TableColumnConfig = {
  key: keyof ISlabDetail;
  header: string;
  subHeader?: string;
  width?: string;
  align?: 'left' | 'center' | 'right';
  colSpan?: number;
  rowSpan?: number;
};

export type ValidationError = {
  field: keyof ISlabDetail;
  message: string;
};

export type ApiResponse<T> = {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
};

export type SortDirection = 'asc' | 'desc';

export type SortConfig = {
  key: keyof ISlabDetail;
  direction: SortDirection;
};

export type FilterConfig = {
  amountRange?: {
    min?: number;
    max?: number;
  };
  periodRange?: {
    min?: number;
    max?: number;
  };
  rateRange?: {
    min?: number;
    max?: number;
  };
};