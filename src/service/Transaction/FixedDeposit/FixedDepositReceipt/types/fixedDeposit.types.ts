export interface FixedDepositFormData {
  memberNo: string;
  accountNumber: string;
  depositAmount: number;
  depositPeriod: string;
  interestRate: number;
  maturityAmount: number;
  depositDate: string;
  maturityDate: string;
}

export interface FormErrors {
  memberNo?: string;
  accountNumber?: string;
  depositAmount?: string;
  depositPeriod?: string;
  interestRate?: string;
  depositDate?: string;
}

export interface UseFixedDepositFormReturn {
  formData: Omit<FixedDepositFormData, 'depositAmount' | 'interestRate' | 'maturityAmount'> & {
    depositAmount: string;
    interestRate: string;
    maturityAmount: string;
  };
  errors: FormErrors;
  updateField: <K extends keyof FixedDepositFormData>(
    field: K,
    value: FixedDepositFormData[K]
  ) => void;
  validateForm: () => boolean;
  resetForm: () => void;
  handlePrint: () => void;
}
