// interface/JournalTransferInterfaces.ts

export interface JournalEntry {
    key: string;
    mbno: string;
    name: string;
    code: string;
    accountName: string;
    debit: number;
    credit: number;
    rdSdSrNo: string;
}

export interface JournalTransferData {
    voucherNo: string;
    transferType: 'headToHead' | 'memberToMember';
    narration: string;
    chequeNo: string;
}

export interface JournalTransferHookReturn {
    formData: JournalTransferData;
    totalDebit: number;
    totalCredit: number;
    data: JournalEntry[];
    updateField: (field: keyof JournalTransferData, value: any) => void;
    handleSave: () => void;
    handleReset: () => void;
    handleExit: () => void;
}
