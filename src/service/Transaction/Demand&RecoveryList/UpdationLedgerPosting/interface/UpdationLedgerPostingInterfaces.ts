// interface/UpdationLedgerPostingInterfaces.ts

export interface LedgerRecord {
    id: string;
    headName: string;
    balance: number;
    demandSend: number;
    demandReceived: number;
    shortRecovery: number;
}

export interface PostingFormData {
    month: string;
    year: string;
    branch: string;
    fromMember: string;
    toMember: string;
    modeOfReceipt: 'CASH' | 'BANK' | 'OTHER';
    totalOfficeAmount: string;
    head: string;
}

export interface UpdationLedgerPostingHookReturn {
    formData: PostingFormData;
    records: LedgerRecord[];
    selectedRecordKeys: React.Key[];
    updateField: (field: keyof PostingFormData, value: any) => void;
    handleSearch: () => void;
    handlePosting: () => void;
    handleReset: () => void;
    handleRowSelection: (selectedRowKeys: React.Key[]) => void;
    handleExit: () => void;
}
