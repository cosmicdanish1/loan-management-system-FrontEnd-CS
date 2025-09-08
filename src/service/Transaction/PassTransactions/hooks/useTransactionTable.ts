import { useState, useEffect, useMemo } from 'react';
import { 
  TransactionRecord, 
  TableState, 
  UseTransactionTableHook 
} from '../interfaces';

const useTransactionTable = (): UseTransactionTableHook => {
  const [state, setState] = useState<TableState>({
    records: [
      {
        id: '1',
        trNo: '001',
        vchrNo: 'V001',
        mbNo: 'MB001',
        name: 'John Doe',
        noOfAcc: '1',
        head: 'Shares',
        transType: 'Credit',
        transAmount: '5000.00',
        vchrTyp: 'Receipt',
        chequeNo: 'CHQ001',
        chequeDate: '2024-01-15'
      },
      {
        id: '2',
        trNo: '002',
        vchrNo: 'V002',
        mbNo: 'MB002',
        name: 'Jane Smith',
        noOfAcc: '2',
        head: 'Monthly Contribution',
        transType: 'Credit',
        transAmount: '2500.00',
        vchrTyp: 'Receipt',
        chequeNo: 'CHQ002',
        chequeDate: '2024-01-16'
      }
    ],
    selectedRecords: new Set(),
    isEditing: false,
    editingRecord: null,
    sortColumn: null,
    sortDirection: 'asc',
    searchTerm: ''
  });

  const actions = {
    addRecord: (record: Omit<TransactionRecord, 'id'>) => {
      const newRecord: TransactionRecord = {
        ...record,
        id: Date.now().toString()
      };
      setState(prev => ({
        ...prev,
        records: [...prev.records, newRecord]
      }));
    },

    updateRecord: (id: string, updatedRecord: Partial<TransactionRecord>) => {
      setState(prev => ({
        ...prev,
        records: prev.records.map(record =>
          record.id === id ? { ...record, ...updatedRecord } : record
        )
      }));
    },

    deleteRecord: (id: string) => {
      setState(prev => ({
        ...prev,
        records: prev.records.filter(record => record.id !== id),
        selectedRecords: new Set([...prev.selectedRecords].filter(selectedId => selectedId !== id))
      }));
    },

    selectRecord: (id: string) => {
      setState(prev => {
        const newSelected = new Set(prev.selectedRecords);
        if (newSelected.has(id)) {
          newSelected.delete(id);
        } else {
          newSelected.add(id);
        }
        return { ...prev, selectedRecords: newSelected };
      });
    },

    selectAllRecords: () => {
      setState(prev => ({
        ...prev,
        selectedRecords: new Set(prev.records.map(record => record.id))
      }));
    },

    clearSelection: () => {
      setState(prev => ({
        ...prev,
        selectedRecords: new Set()
      }));
    },

    startEditing: (record: TransactionRecord) => {
      setState(prev => ({
        ...prev,
        isEditing: true,
        editingRecord: { ...record }
      }));
    },

    stopEditing: () => {
      setState(prev => ({
        ...prev,
        isEditing: false,
        editingRecord: null
      }));
    },

    sortBy: (column: keyof TransactionRecord) => {
      setState(prev => {
        const newDirection = prev.sortColumn === column && prev.sortDirection === 'asc' ? 'desc' : 'asc';
        return {
          ...prev,
          sortColumn: column,
          sortDirection: newDirection
        };
      });
    },

    setSearchTerm: (term: string) => {
      setState(prev => ({ ...prev, searchTerm: term }));
    },

    saveData: () => {
      console.log('Data saved:', state.records);
      alert('Data saved successfully!');
    },

    cancelChanges: () => {
      setState(prev => ({
        ...prev,
        isEditing: false,
        editingRecord: null,
        selectedRecords: new Set()
      }));
    }
  };

  const filteredRecords = useMemo(() => {
    let filtered = state.records.filter(record =>
      Object.values(record).some(value =>
        value.toLowerCase().includes(state.searchTerm.toLowerCase())
      )
    );

    if (state.sortColumn) {
      filtered.sort((a, b) => {
        const aValue = a[state.sortColumn!];
        const bValue = b[state.sortColumn!];
        const comparison = aValue.localeCompare(bValue);
        return state.sortDirection === 'asc' ? comparison : -comparison;
      });
    }

    return filtered;
  }, [state.records, state.searchTerm, state.sortColumn, state.sortDirection]);

  return {
    state,
    actions,
    filteredRecords
  };
};

export default useTransactionTable;
