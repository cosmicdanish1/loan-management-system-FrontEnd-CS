export interface NomineeDetail {
  id: string;
  name: string;
  address: string;
  age: string;
  relation: string;
}

export interface ModifyFDData {
  selectFD: string;
  prefix: string;
  firstName: string;
  middleName: string;
  lastName: string;
  certificateNo: string;
  depositDate: string;
  rate: string;
  depositUnit: string;
  depositPeriod: string;
  maturityDate: string;
  modeOfPayment: string;
  fdAmount: string;
  maturityAmount: string;
  intAmount: string;
  interestBalance: string;
  lastIntPaymentDate: string;
  interestPaid: string;
  status: string;
  nominees: NomineeDetail[];
}

export interface ModifyFDHookReturn {
  data: ModifyFDData;
  updateSelectFD: (value: string) => void;
  updatePrefix: (value: string) => void;
  updateFirstName: (value: string) => void;
  updateMiddleName: (value: string) => void;
  updateLastName: (value: string) => void;
  updateCertificateNo: (value: string) => void;
  updateDepositDate: (value: string) => void;
  updateRate: (value: string) => void;
  updateDepositUnit: (value: string) => void;
  updateDepositPeriod: (value: string) => void;
  updateMaturityDate: (value: string) => void;
  updateModeOfPayment: (value: string) => void;
  updateFdAmount: (value: string) => void;
  updateMaturityAmount: (value: string) => void;
  updateIntAmount: (value: string) => void;
  updateInterestBalance: (value: string) => void;
  updateLastIntPaymentDate: (value: string) => void;
  updateInterestPaid: (value: string) => void;
  updateStatus: (value: string) => void;
  addNominee: () => void;
  removeNominee: (id: string) => void;
  updateNominee: (id: string, field: keyof Omit<NomineeDetail, 'id'>, value: string) => void;
  save: () => void;
  reset: () => void;
}
