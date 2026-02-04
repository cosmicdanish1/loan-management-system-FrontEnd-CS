// hooks/useDayend.ts
import { useState, useCallback, useMemo, useEffect } from 'react';
import type { DayendData, UseDayendReturn } from '../interface/dayend';
import { API_BASE_URL } from '../../../../services/apiVersionConfig';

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

  // Fetch dayend data from backend
  const fetchDayendData = useCallback(async (): Promise<DayendData> => {
    try {
      console.log('📤 FRONTEND: Fetching day-end data from backend...');

      // Call the backend API to get day-end summary
      const response = await fetch(`${API_BASE_URL}/admin/day-end/summary`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          // Add authentication token if available
          ...(localStorage.getItem('token') && {
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          })
        },
      });

      console.log('📥 FRONTEND: Response status:', response.status);

      if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ FRONTEND: Failed to fetch day-end data:', errorText);
        throw new Error(`Failed to fetch day-end data: ${response.statusText}`);
      }

      const result = await response.json();
      console.log('✅ FRONTEND: Day-end data received:', result);

      // Transform backend response to match our DayendData interface
      const data: DayendData = {
        date: result.date || result.data?.date || getCurrentDate(),
        openingBalance: Number(result.openingBalance || result.data?.openingBalance || 0),
        totalCredit: Number(result.totalCredit || result.data?.totalCredit || 0),
        totalDebit: Number(result.totalDebit || result.data?.totalDebit || 0),
        closingBalance: Number(result.closingBalance || result.data?.closingBalance || 0),
      };

      return data;
    } catch (err) {
      console.error('❌ FRONTEND: Error in fetchDayendData:', err);
      throw err;
    }
  }, []);

  // Refresh dayend data
  const refreshData = useCallback(async (): Promise<void> => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await fetchDayendData();
      setDayendData(data);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch dayend data';
      setError(errorMessage);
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

      console.log('📤 FRONTEND: Initiating day-end process...');

      // Call the backend API to initiate day-end processing
      const response = await fetch(`${API_BASE_URL}/admin/day-end/initiate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include', // include cookies for session auth
        body: JSON.stringify({
          processDate: dayendData.date, // backend expects processDate
          // optional fields: processTypes, forceReprocess can be added here if needed
        }),
      });

      console.log('📥 FRONTEND: Day-end process response status:', response.status);

      if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ FRONTEND: Day-end process failed:', errorText);

        // Try to parse error message
        let userMessage = 'Failed to process day-end';
        try {
          const errorData = JSON.parse(errorText);
          userMessage = errorData.message || errorText;
        } catch {
          userMessage = errorText;
        }

        throw new Error(userMessage);
      }

      const result = await response.json();
      console.log('✅ FRONTEND: Day-end process completed:', result);

      // Show success message if in Electron
      if (window.electronAPI?.showMessageBox) {
        await window.electronAPI.showMessageBox({
          type: 'info',
          title: 'Day-End Processing',
          message: 'Day-End Closed Successfully!',
          detail: `Date: ${dayendData.date}\nStatus: ${result.status || 'COMPLETED'}\n\nThe system date will advance to the next business day.`,
          buttons: ['OK']
        });
      }

      // Refresh data after processing
      await refreshData();
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to process dayend';
      setError(errorMessage);
      console.error('❌ FRONTEND: Error processing dayend:', err);

      // Show error message if in Electron
      if (window.electronAPI?.showMessageBox) {
        await window.electronAPI.showMessageBox({
          type: 'error',
          title: 'Day-End Processing Error',
          message: 'Failed to Close Day-End',
          detail: errorMessage,
          buttons: ['OK']
        });
      }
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
