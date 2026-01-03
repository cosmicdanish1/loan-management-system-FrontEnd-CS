// interface/CompulsoryDepositInterfaces.ts

export interface DepositTransaction {
    amount: string;
    incomeHead: string;
}

export interface CompulsoryDepositHookReturn {
    formData: DepositTransaction;
    updateField: (field: keyof DepositTransaction, value: string) => void;
    handleSave: () => void;
    handleReset: () => void;
    handleExit: () => void;
}
