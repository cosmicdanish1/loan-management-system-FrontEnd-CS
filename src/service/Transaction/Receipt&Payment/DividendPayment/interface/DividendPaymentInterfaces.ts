// interface/DividendPaymentInterfaces.ts

export interface DividendEntry {
    key: string;
    id: number;
    wrNo: string;
    year: number;
    shareAmount: number;
    balance: number;
    rate: number;
    dividend: number;
}

export interface DividendPaymentData {
    memberNo: string;
    subDivision: string;
    paymentMode: string;
    chequeDate: any;
    chequeNo: string;
    bankName: string;
    narration: string;
}

export interface DividendPaymentHookReturn {
    formData: DividendPaymentData;
    actualAmount: number;
    bankBalance: number;
    data: DividendEntry[];
    isLoading: boolean;
    showLookupModal: boolean;
    setShowLookupModal: (show: boolean) => void;
    updateField: (field: keyof DividendPaymentData, value: any) => void;
    handleSave: () => void;
    handleReset: () => void;
    handleExit: () => void;
}
