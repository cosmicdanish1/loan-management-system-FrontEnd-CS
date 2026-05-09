// interface/SavingTransactionInterfaces.ts

export interface SavingTransactionData {
    voucherNo: string;
    memberNo: string;
    memberName: string;
    accountNo: string;
    accountType: string;
    transactionType: 'deposit' | 'withdrawal';
    transactionDate: any;
    amount: string;
    narration: string;
    paymentMode: 'cash' | 'transfer' | 'cheque';
    chequeNo: string;
    chequeDate: any;
    bankName: string;
}

export interface SavingTransactionHookReturn {
    formData: SavingTransactionData;
    accountBalance: number;
    data: any[];
    isLoading: boolean;
    lastSaved: { voucherNo: string; memberNo: string; memberName: string; amount: number; type: string } | null;
    updateField: (field: keyof SavingTransactionData, value: any) => void;
    handleMemberSelect: (memberNo: string, memberData?: any) => void;
    handleSave: () => void;
    handleReset: () => void;
    handleExit: () => void;
}
