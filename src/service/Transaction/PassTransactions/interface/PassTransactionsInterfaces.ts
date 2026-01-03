// interface/PassTransactionsInterfaces.ts

export interface TransactionEntry {
    key: string;
    trNo: string;
    vchrNo: string;
    mbNo: string;
    name: string;
    noOfAcc: string;
    head: string;
    transType: string;
    transAmount: string;
    vchrTyp: string;
    chequeNo: string;
    chequeDate: string;
    bankName: string;
    passFlag: string;
    narration: string;
}

export interface PassTransactionsHookReturn {
    transactionData: TransactionEntry[];
    handleRefresh: () => void;
    handleExport: () => void;
    handleExit: () => void;
}
