import { useState, useCallback, useEffect } from 'react';
import { LedgerEntry, LedgerState, DateFormat, DateRange } from '../interfaces/Ledger.interface';

const useDetailLedger = (initialHeadName: string = '') => {
  const today = new Date();
  const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
  
  const [state, setState] = useState<Omit<LedgerState, 'entries'>>({
    headName: initialHeadName,
    fromDate: firstDayOfMonth,
    toDate: today,
    isLoading: false,
    error: null,
    openingBalance: 0,
    closingBalance: 0,
  });

  const [entries, setEntries] = useState<LedgerEntry[]>([]);

  const formatDate = useCallback((date: Date, format: DateFormat = 'DD-MMM-YYYY'): string => {
    const day = date.getDate().toString().padStart(2, '0');
    const month = date.toLocaleString('default', { month: 'short' });
    const year = date.getFullYear();
    
    if (format === 'YYYY-MM-DD') {
      return `${year}-${(date.getMonth() + 1).toString().padStart(2, '0')}-${day}`;
    }
    
    return `${day}-${month}-${year}`;
  }, []);

  const fetchLedgerData = useCallback(async () => {
    try {
      setState(prev => ({ ...prev, isLoading: true, error: null }));
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Mock data - in a real app, this would come from an API
      const mockEntries: LedgerEntry[] = [
        {
          id: 'opening',
          date: new Date(state.fromDate),
          voucherNo: 'OPENING',
          description: 'Opening Balance',
          debit: 0,
          credit: 0,
          balance: state.openingBalance,
          isOpening: true,
        },
        // Add more mock entries as needed
      ];
      
      setEntries(mockEntries);
      
    } catch (error) {
      setState(prev => ({
        ...prev,
        error: 'Failed to fetch ledger data. Please try again.',
      }));
    } finally {
      setState(prev => ({ ...prev, isLoading: false }));
    }
  }, [state.fromDate, state.toDate, state.openingBalance]);

  const updateDateRange = useCallback(({ fromDate, toDate }: DateRange) => {
    setState(prev => ({
      ...prev,
      fromDate,
      toDate,
    }));
  }, []);

  const updateHeadName = useCallback((headName: string) => {
    setState(prev => ({
      ...prev,
      headName,
    }));
  }, []); 

  const handlePrint = useCallback(() => {
    // In a real app, you would implement print functionality here
    window.print();
  }, []);

  const handleScreenView = useCallback(() => {
    // In a real app, you would implement screen view logic here
    console.log('Viewing on screen');
  }, []);

  // Fetch data when date range changes
  useEffect(() => {
    fetchLedgerData();
  }, [fetchLedgerData]);

  return {
    state: {
      ...state,
      entries,
    },
    formatDate,
    updateDateRange,
    updateHeadName,
    handlePrint,
    handleScreenView,
  };
};

export default useDetailLedger;
