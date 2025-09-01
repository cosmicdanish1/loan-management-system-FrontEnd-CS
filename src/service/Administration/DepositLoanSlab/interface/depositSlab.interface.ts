// interfaces/depositSlab.interface.ts

export interface ISlabDetail {
    srNo: number;
    amountFrom: string;
    amountUpTo: string;
    periodFrom: string;
    periodUpTo: string;
    unit: string;
    rate: string;
    prematureRate: string;
    applicableFrom: string;
    applicableUpTo: string;
  }
  
  export interface IDepositInterestSlabProps {
    onClose?: () => void;
    initialDepositType?: DepositType;
    initialSlabDetails?: ISlabDetail[];
  }
  
  export interface IDepositSlabState {
    depositType: DepositType;
    slabDetails: ISlabDetail[];
    isLoading: boolean;
    error: string | null;
  }
  
  export type DepositType = 'fixed' | 'recurring' | 'loan';
  
  export enum DepositTypeEnum {
    FIXED = 'fixed',
    RECURRING = 'recurring',
    LOAN = 'loan'
  }
  
  export interface IDepositTypeOption {
    value: DepositType;
    label: string;
    isActive: boolean;
  }