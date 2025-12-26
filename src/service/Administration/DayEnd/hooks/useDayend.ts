// hooks/useDayend.ts
import { useState, useCallback, useMemo, useEffect } from 'react';
import type { DayendData, UseDayendReturn } from '../interface/dayend';

// Helper function to get current date in YYYY-MM-DD format
const getCurrentDate = (): string => {
  const date = new Date();
  return date.toISOString().split('T')[0] || date.toLocaleDateString('en-CA'); // en-CA gives YYYY-MM-DD format
};

// Initial state for dayend data
const initialDayendData: DayendData = {
  date: getCurrentDate(),
  openingBalance: 0,
  totalCredit: 0,
  totalDebit: 0,
  closingBalance: 0,
};

export const useDayend = (): UseDayendReturn => {
  const [dayendData, setDayendData] = useState<DayendData>(initialDayendData);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Format currency amount
  const formatAmount = useCallback((amount: number): string => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 2,
    }).format(amount);
  }, []);

  // Format date for display
  const formatDate = useCallback((date: string): string => {
    return new Date(date).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  }, []);

  // Fetch dayend data (mock implementation)
  const fetchDayendData = useCallback(async (): Promise<DayendData> => {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Mock data - in real app, this would come from API
    const mockData: DayendData = {
      date: getCurrentDate(),
      openingBalance: 250000.00,
      totalCredit: 150000.00,
      totalDebit: 80000.00,
      closingBalance: 320000.00, // opening + credit - debit
    };
    
    return mockData;
  }, []);

  // Refresh dayend data
  const refreshData = useCallback(async (): Promise<void> => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await fetchDayendData();
      setDayendData(data);
    } catch (err) {
      setError('Failed to fetch dayend data');
      console.error('Error fetching dayend data:', err);
    } finally {
      setIsLoading(false);
    }
  }, [fetchDayendData]);

  // Process dayend
  const processDayend = useCallback(async (): Promise<void> => {
    try {
      setIsProcessing(true);
      setError(null);
      
      // Simulate dayend processing
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // In real app, this would call the dayend process API
      console.log('Dayend processed for:', dayendData.date);
      
      // Refresh data after processing
      await refreshData();
    } catch (err) {
      setError('Failed to process dayend');
      console.error('Error processing dayend:', err);
    } finally {
      setIsProcessing(false);
    }
  }, [dayendData.date, refreshData]);

  // Load initial data
  useEffect(() => {
    refreshData();
  }, [refreshData]);

  return {
    dayendData,
    isProcessing,
    isLoading,
    error,
    processDayend,
    refreshData,
    formatAmount,
    formatDate,
  };
};

// Hook for dayend calculations
export const useDayendCalculations = (data: DayendData) => {
  return useMemo(() => {
    const calculatedClosingBalance = data.openingBalance + data.totalCredit - data.totalDebit;
    const isBalanced = Math.abs(calculatedClosingBalance - data.closingBalance) < 0.01;
    
    return {
      calculatedClosingBalance,
      isBalanced,
      difference: data.closingBalance - calculatedClosingBalance,
    };
  }, [data]);
};
