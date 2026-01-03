// interface/FdRdSbEntryInterfaces.ts

export type EntryType = 'FD' | 'RD' | 'SB';

export interface FdRdSbEntryData {
    entryType: EntryType;
    memberNo: string;
    accountNo: string;
    memberName: string;
    depositDate: string;
    amount: string;
    rate: string;
    period: string;
    maturityDate: string;
    maturityAmount: string;
    remarks: string;
}

export interface FdRdSbEntryHookReturn {
    formData: FdRdSbEntryData;
    updateField: (field: keyof FdRdSbEntryData, value: any) => void;
    handleSave: () => void;
    handleClear: () => void;
    handleExit: () => void;
}
