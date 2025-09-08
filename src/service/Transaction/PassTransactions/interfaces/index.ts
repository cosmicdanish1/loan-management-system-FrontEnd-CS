export interface TransactionRecord {
  id: string;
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
}

export interface TableState {
  records: TransactionRecord[];
  selectedRecords: Set<string>;
  isEditing: boolean;
  editingRecord: TransactionRecord | null;
  sortColumn: keyof TransactionRecord | null;
  sortDirection: 'asc' | 'desc';
  searchTerm: string;
}

export interface UseTransactionTableHook {
  state: TableState;
  actions: {
    addRecord: (record: Omit<TransactionRecord, 'id'>) => void;
    updateRecord: (id: string, record: Partial<TransactionRecord>) => void;
    deleteRecord: (id: string) => void;
    selectRecord: (id: string) => void;
    selectAllRecords: () => void;
    clearSelection: () => void;
    startEditing: (record: TransactionRecord) => void;
    stopEditing: () => void;
    sortBy: (column: keyof TransactionRecord) => void;
    setSearchTerm: (term: string) => void;
    saveData: () => void;
    cancelChanges: () => void;
  };
  filteredRecords: TransactionRecord[];
}
