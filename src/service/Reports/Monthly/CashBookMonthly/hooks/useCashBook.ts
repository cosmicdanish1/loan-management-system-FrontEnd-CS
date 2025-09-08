import { useState, useCallback } from 'react';
import { CashBookData, CashBookEntry, CashBookState } from '../interfaces/CashBook.interface';

const useCashBook = () => {
  const [state, setState] = useState<CashBookState>({
    month: 'Aug',
    year: '2025',
    entries: [
      { code: '001', headName: 'Member Contributions', receipt: 15000, payment: 0 },
      { code: '002', headName: 'Loan Repayments', receipt: 25000, payment: 0 },
      { code: '003', headName: 'Interest Income', receipt: 5000, payment: 0 },
      { code: '004', headName: 'Salary Payments', receipt: 0, payment: 18000 },
      { code: '005', headName: 'Office Maintenance', receipt: 0, payment: 5000 },
      { code: '006', headName: 'Loan Disbursements', receipt: 0, payment: 30000 },
    ],
    isLoading: false,
    error: null,
  });

  const updateMonth = useCallback((month: string) => {
    setState(prev => ({ ...prev, month }));
  }, []);

  const updateYear = useCallback((year: string) => {
    setState(prev => ({ ...prev, year }));
  }, []);

  const fetchData = useCallback(async () => {
    try {
      setState(prev => ({ ...prev, isLoading: true, error: null }));
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // In a real app, you would fetch data from an API here
      // const response = await fetch(`/api/cashbook?month=${state.month}&year=${state.year}`);
      // const data = await response.json();
      // setState(prev => ({ ...prev, ...data, isLoading: false }));
      
    } catch (error) {
      setState(prev => ({
        ...prev,
        error: 'Failed to fetch cash book data. Please try again.',
        isLoading: false,
      }));
    } finally {
      setState(prev => ({ ...prev, isLoading: false }));
    }
  }, [state.month, state.year]);

  const handlePrint = useCallback(() => {
    // In a real app, you would implement print functionality here
    window.print();
  }, []);

  const handleExport = useCallback((format: 'pdf' | 'excel' | 'csv') => {
    // In a real app, you would implement export functionality here
    console.log(`Exporting to ${format}...`);
  }, []);

  // Calculate totals
  const totals = state.entries.reduce(
    (acc, entry) => ({
      receipt: acc.receipt + entry.receipt,
      payment: acc.payment + entry.payment,
    }),
    { receipt: 0, payment: 0 }
  );

  const balance = totals.receipt - totals.payment;

  return {
    state,
    totals: {
      ...totals,
      balance,
    },
    updateMonth,
    updateYear,
    fetchData,
    handlePrint,
    handleExport,
  };
};

export default useCashBook;
