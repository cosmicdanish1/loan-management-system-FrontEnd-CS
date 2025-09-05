export interface FDDetails {
  certNo: string;
  rate: string;
  depPer: string;
  fdInterest: string;
  fdAmount: string;
  intPaymentMode: string;
  depositDate: string;
  depositUnit: string;
  maturityDate: string;
  lastIntPaidDate: string;
  interestPaid: string;
  maturityAmount: string;
}

export interface FDVoucher {
  voucherNo: string;
  transDate: string;
  memberNo: string;
  certNo: string;
  accNo: string;
  officeNo: string;
  applRate: string;
  calcIntt: string;
  narration: string;
}

export interface FDInterestVoucherFormData {
  fdVoucher: FDVoucher;
  fdDetails: FDDetails;
  totalAmount: number;
  fdOption: 'interest' | 'payment';
}

export interface FormErrors {
  memberNo?: string;
  certNo?: string;
  accNo?: string;
  officeNo?: string;
  [key: string]: string | undefined;
}

export interface UseFDInterestVoucherReturn {
  formData: FDInterestVoucherFormData;
  errors: FormErrors;
  updateField: <K extends keyof FDVoucher>(field: K, value: FDVoucher[K]) => void;
  updateFdDetails: <K extends keyof FDDetails>(field: K, value: FDDetails[K]) => void;
  validateForm: () => boolean;
  resetForm: () => void;
  handlePrint: () => void;
  setFdOption: (option: 'interest' | 'payment') => void;
}
