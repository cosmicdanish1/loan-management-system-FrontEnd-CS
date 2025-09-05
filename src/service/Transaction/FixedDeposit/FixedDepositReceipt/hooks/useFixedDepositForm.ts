import { useState, useCallback, useMemo } from 'react';
import { validateFixedDepositForm, safeParseNumber } from '../utils/validation';
import type { FixedDepositFormData } from '../types/fixedDeposit.types';

const initialFixedDepositData: FixedDepositFormData = {
  memberNo: '',
  accountNumber: '',
  depositAmount: 0,
  depositPeriod: '',
  interestRate: 0,
  maturityAmount: 0,
  depositDate: '',
  maturityDate: '',
};

export const useFixedDepositForm = (initialData?: Partial<FixedDepositFormData>) => {
  const [formData, setFormData] = useState<FixedDepositFormData>(() => ({
    ...initialFixedDepositData,
    ...initialData,
  }));
  
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Calculate maturity amount and date whenever relevant fields change
  const calculateMaturityDetails = useCallback((data: FixedDepositFormData): FixedDepositFormData => {
    const updatedData = { ...data };
    
    // Calculate maturity amount
    const amount = safeParseNumber(updatedData.depositAmount);
    const rate = safeParseNumber(updatedData.interestRate);
    const period = updatedData.depositPeriod ? parseInt(updatedData.depositPeriod) : 0;
    
    if (amount > 0 && rate > 0 && period > 0) {
      const interest = (amount * rate * period) / (12 * 100);
      updatedData.maturityAmount = amount + interest;
    } else {
      updatedData.maturityAmount = 0;
    }
    
    // Calculate maturity date
    if (updatedData.depositDate && period > 0) {
      const depositDate = new Date(updatedData.depositDate);
      if (!isNaN(depositDate.getTime())) {
        const maturityDate = new Date(depositDate);
        maturityDate.setMonth(maturityDate.getMonth() + period);
        updatedData.maturityDate = maturityDate.toISOString().split('T')[0] || '';
      }
    } else {
      updatedData.maturityDate = '';
    }
    
    return updatedData;
  }, []);

  // Update any top-level field with validation
  const updateField = useCallback(<K extends keyof FixedDepositFormData>(
    field: K,
    value: FixedDepositFormData[K]
  ) => {
    setFormData(prev => {
      // Create updated form data
      const updated = { ...prev, [field]: value };
      
      // Recalculate maturity details if relevant fields change
      if (['depositAmount', 'interestRate', 'depositPeriod', 'depositDate'].includes(field)) {
        return calculateMaturityDetails(updated);
      }
      
      return updated;
    });
    
    // Clear error for the field being updated
    if (errors[field]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  }, [calculateMaturityDetails, errors]);

  // Validate the entire form
  const validateForm = useCallback((): boolean => {
    const validation = validateFixedDepositForm(formData);
    if (!validation.isValid) {
      const fieldErrors = validation.errors.reduce((acc, error) => {
        // Map error messages to fields if possible
        if (error.includes('Member number')) return { ...acc, memberNo: error };
        if (error.includes('Account number')) return { ...acc, accountNumber: error };
        if (error.includes('Deposit amount')) return { ...acc, depositAmount: error };
        if (error.includes('Deposit period')) return { ...acc, depositPeriod: error };
        if (error.includes('Interest rate')) return { ...acc, interestRate: error };
        if (error.includes('Deposit date')) return { ...acc, depositDate: error };
        return acc;
      }, {} as Record<string, string>);
      
      setErrors(fieldErrors);
      return false;
    }
    
    setErrors({});
    return true;
  }, [formData]);

  // Reset form to initial state
  const resetForm = useCallback(() => {
    setFormData(initialData ? {
      ...initialFixedDepositData,
      ...initialData,
    } : initialFixedDepositData);
    setErrors({});
  }, [initialData]);

  // Handle print action
  const handlePrint = useCallback(() => {
    if (validateForm()) {
      window.print();
    }
  }, [validateForm]);

  // Format form data for display
  const formattedFormData = useMemo(() => ({
    ...formData,
    depositAmount: Number(formData.depositAmount).toFixed(2),
    interestRate: Number(formData.interestRate).toFixed(2),
    maturityAmount: Number(formData.maturityAmount).toFixed(2),
  }), [formData]);

  return {
    formData: formattedFormData,
    errors,
    updateField,
    validateForm,
    resetForm,
    handlePrint,
  };
};

export type UseFixedDepositFormReturn = ReturnType<typeof useFixedDepositForm>;
