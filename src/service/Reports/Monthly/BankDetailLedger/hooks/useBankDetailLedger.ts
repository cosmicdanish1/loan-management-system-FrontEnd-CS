import { useState, useCallback, useEffect } from 'react';
import { 
  BankDetailLedgerState, 
  BankAccountInfo, 
  BankTransaction,
  DateRange 
} from '../interfaces/BankDetailLedger.interface';

const useBankDetailLedger = (initialBankAccount?: BankAccountInfo) => {
  const today = new Date();
  const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
  
  const [state, setState] = useState<Omit<BankDetailLedgerState, 'transactions'>>({
    bankName: initialBankAccount?.bankName || '',
    accountNo: initialBankAccount?.accountNo || '',
    fromDate: firstDayOfMonth,
    toDate: today,
    isLoading: false,
    error: null,
    openingBalance: 0,
    closingBalance: 0,
  });

  const [transactions, setTransactions] = useState<BankTransaction[]>([]);
  const [accountInfo, setAccountInfo] = useState<BankAccountInfo | null>(initialBankAccount || null);

  const fetchBankTransactions = useCallback(async () => {
    try {
      setState(prev => ({ ...prev, isLoading: true, error: null }));
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Mock data - in a real app, this would come from an API
      const mockTransactions: BankTransaction[] = [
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
        // Add more mock transactions as needed
      ];
      
      setTransactions(mockTransactions);
      
    } catch (error) {
      setState(prev => ({
        ...prev,
        error: 'Failed to fetch bank transactions. Please try again.',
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

  const updateBankAccount = useCallback((info: BankAccountInfo) => {
    setAccountInfo(info);
    setState(prev => ({
      ...prev,
      bankName: info.bankName,
      accountNo: info.accountNo,
    }));
  }, []);

  const handlePrint = useCallback(() => {
    window.print();
  }, []);

  const handleScreenView = useCallback(() => {
    console.log('Viewing bank details on screen');
  }, []);

  // Fetch transactions when date range or account changes
  useEffect(() => {
    if (accountInfo) {
      fetchBankTransactions();
    }
  }, [fetchBankTransactions, accountInfo]);

  return {
    state: {
      ...state,
      transactions,
    },
    accountInfo,
    updateDateRange,
    updateBankAccount,
    handlePrint,
    handleScreenView,
  };
};

export default useBankDetailLedger;
