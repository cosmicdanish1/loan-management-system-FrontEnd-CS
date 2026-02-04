// interface/VoucherPaymentInterfaces.ts

export interface PaymentEntry {
    key: string;
    code: string;
    name: string;
    amount: number;
}

export interface PendingVoucher {
    id: number;
    voucherNo: string;
    loanCaseNo: string;
    memberNo: string;
    memberName: string;
    loanType: string;
    amount: number;
    paymentMode: string;
    chequeNo?: string;
    bankName?: string;
    chequeDate?: string;
    narration: string;
    createdDate: string;
    createdBy: string;
    breakdown?: Array<{
        srNo: string;
        code: string;
        name: string;
        amount: number;
        rp: string;
    }>;
}

export interface VoucherPaymentData {
    voucherNo: string;
    memberNo: string;
    subDivision: string;
    paymentType: string;
    paymentMode: string;
    chequeDate: any; // Using any for dayjs object to match state
    chequeNo: string;
    bankName: string;
}

export interface VoucherPaymentHookReturn {
    formData: VoucherPaymentData;
    actualAmount: number;
    bankBalance: number;
    pendingVouchers: PendingVoucher[];
    isLoadingVouchers: boolean;
    isPassModalOpen: boolean;
    selectedVoucher: PendingVoucher | null;
    updateField: (field: keyof VoucherPaymentData, value: any) => void;
    fetchPendingVouchers: () => void;
    handlePassTransaction: (voucher: PendingVoucher) => void;
    confirmPassTransaction: () => void;
    closePassModal: () => void;
    handleClear: () => void;
    handleSave: () => void;
    handleExit: () => void;
    data: PaymentEntry[];
}
