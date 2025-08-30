export interface FDRDetail {
  id: number;
  lien: boolean;
  fdrNo: string;
  accountNo: string;
  depDate: string;
  period: string;
  unit: string;
  rate: string;
  amount: string;
  matAmount: string;
}

export interface LoanAgainstDeposit {
  isEnabled: boolean;
  fdrDetails: FDRDetail[];
}
