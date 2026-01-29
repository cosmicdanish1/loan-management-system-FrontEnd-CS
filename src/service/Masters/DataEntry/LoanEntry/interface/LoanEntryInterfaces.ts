// interface/LoanEntryInterfaces.ts

export interface Guarantor {
    id: string;
    name: string;
    memberNo: string;
    relation: string;
}

export interface LoanEntryData {
    memberNo: string;
    memberName: string;
    loanType: string;
    loanAmount: string;
    interestRate: string;
    loanPeriod: string;
    disbursementDate: string;
    installmentAmount: string;
    purpose: string;
    guarantors: Guarantor[];
    remarks: string;
}

export interface LoanEntryHookReturn {
    formData: LoanEntryData;
    updateField: (field: keyof LoanEntryData, value: any) => void;
    addGuarantor: () => void;
    updateGuarantor: (id: string, field: keyof Guarantor, value: string) => void;
    removeGuarantor: (id: string) => void;
    handleSave: () => void;
    handleClear: () => void;
    handleExit: () => void;
    searchMember: (memberNo: string) => Promise<void>;
    searchGuarantor: (id: string, memberNo: string) => Promise<void>;
    isSearching: boolean;
}
