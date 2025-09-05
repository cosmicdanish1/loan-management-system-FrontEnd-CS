export interface DividendRecord {
  id: string;
  wrNo: string;
  balance: number;
  rate: number;
  dividend: number;
}

export interface ChequeDetails {
  date: string;
  chequeNo: string;
  bank: string;
}

export type PaymentMode = 'cash' | 'bank';

export interface DividendFormData {
  memberNo: string;
  subDivision: string;
  transDate: string;
  paymentMode: PaymentMode;
  actualAmount: number;
  bankBal: number;
  chequeDetails: ChequeDetails;
  dividendRecords: DividendRecord[];
  narration: string;
  totalDividend: number;
}

export interface DividendFormActions {
  updateField: <K extends keyof DividendFormData>(
    field: K,
    value: DividendFormData[K]
  ) => void;
  updateChequeDetails: <K extends keyof ChequeDetails>(
    field: K,
    value: ChequeDetails[K]
  ) => void;
  addDividendRecord: () => void;
  updateDividendRecord: (
    index: number,
    field: keyof DividendRecord,
    value: string | number
  ) => void;
  removeDividendRecord: (index: number) => void;
  calculateDividend: (index: number) => void;
  resetForm: () => void;
}

export type UseDividendFormReturn = {
  formData: DividendFormData & { totalDividend: number };
  errors: Record<string, string>;
  validateForm: () => boolean;
  updateField: <K extends keyof DividendFormData>(
    field: K,
    value: DividendFormData[K]
  ) => void;
  updateChequeDetails: <K extends keyof ChequeDetails>(
    field: K,
    value: ChequeDetails[K]
  ) => void;
  addDividendRecord: () => void;
  updateDividendRecord: (
    index: number,
    field: keyof Omit<DividendRecord, 'id'>,
    value: string | number
  ) => void;
  removeDividendRecord: (index: number) => void;
  calculateDividend: (index: number) => void;
  resetForm: () => void;
};
