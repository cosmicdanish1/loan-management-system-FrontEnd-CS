// interface/PaymentVoucherInterfaces.ts

export interface RowData {
    id: string; // Added ID for better key management
    code: string;
    name: string;
    amount: string;
    rdSrNo: string;
}

export interface PaymentVoucherData {
    voucherNo: string;
    transDate: string;
    paymentType: 'payment' | 'general';
    memberNo: string;
    memberName?: string; // Added for UI display
    officeNo: string;
    narration: string;
}

export interface PaymentVoucherHookReturn {
    formData: PaymentVoucherData;
    rows: RowData[];
    totalAmount: number;
    updateFormData: (field: keyof PaymentVoucherData, value: any) => void;
    addRow: () => void;
    updateRow: (id: string, field: keyof RowData, value: string) => void;
    removeRow: (id: string) => void;
    handleSave: () => void;
    handleClear: () => void;
    handleExit: () => void;
    loading: boolean;
    pendingVouchers: any[];
}
