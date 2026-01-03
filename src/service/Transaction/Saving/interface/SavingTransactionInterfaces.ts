// interface/SavingTransactionInterfaces.ts

export interface SavingTransactionData {
    voucherNo: string;
    memberNo: string;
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
    data: any[]; // Placeholder for transaction history
    updateField: (field: keyof SavingTransactionData, value: any) => void;
    handleSave: () => void;
    handleReset: () => void;
    handleExit: () => void;
}
