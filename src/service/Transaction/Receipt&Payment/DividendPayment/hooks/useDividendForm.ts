import { useState, useCallback, useMemo } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { validateDividendForm, safeParseNumber } from '../utils/validation';
import type { DividendFormData, DividendRecord, PaymentMode, ChequeDetails } from '../types/dividend.types';

const createDefaultRecord = (): DividendRecord => ({
  id: uuidv4(),
  wrNo: '',
  balance: 0,
  rate: 0,
  dividend: 0
});

const initialDividendData: DividendFormData = {
  memberNo: '',
  subDivision: '',
  transDate: new Date().toLocaleDateString('en-GB'),
  paymentMode: 'cash',
  actualAmount: 0,
  bankBal: 0,
  chequeDetails: {
    date: new Date().toLocaleDateString('en-GB'),
    chequeNo: '',
    bank: '',
  },
  dividendRecords: [createDefaultRecord()],
  narration: '',
  totalDividend: 0,
};

export const useDividendForm = (initialData?: Partial<DividendFormData>) => {
  const [formData, setFormData] = useState<DividendFormData>(() => {
    const defaultData = {
      ...initialDividendData,
      ...initialData,
      dividendRecords: initialData?.dividendRecords?.length 
        ? initialData.dividendRecords.map(record => ({
            ...createDefaultRecord(),
            ...record,
            id: record.id || uuidv4()
          }))
        : [createDefaultRecord()],
    };
    
    // Ensure all records have a unique ID
    defaultData.dividendRecords.forEach(record => {
      if (!record.id) {
        record.id = uuidv4();
      }
    });
    
    return defaultData;
  });
  
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Calculate total dividend whenever records change
  const totalDividend = useMemo(() => {
    return formData.dividendRecords.reduce(
      (sum: number, record: DividendRecord) => sum + (record.dividend || 0),
      0
    );
  }, [formData.dividendRecords]);

  // Validate form field
  const validateField = useCallback((field: keyof DividendFormData, value: any): boolean => {
    // Simple validation logic - can be expanded based on requirements
    if (field === 'memberNo' && !value?.trim()) {
      setErrors(prev => ({ ...prev, memberNo: 'Member number is required' }));
      return false;
    }
    
    if (field === 'subDivision' && !value?.trim()) {
      setErrors(prev => ({ ...prev, subDivision: 'Sub-division is required' }));
      return false;
    }
    
    // Clear error if validation passes
    setErrors(prev => {
      const newErrors = { ...prev };
      delete newErrors[field];
      return newErrors;
    });
    
    return true;
  }, []);

  // Validate the entire form
  const validateForm = useCallback((): boolean => {
    const validation = validateDividendForm(formData);
    if (!validation.isValid) {
      const fieldErrors = validation.errors.reduce((acc, error) => {
        // Map error messages to fields if possible
        if (error.includes('Member number')) return { ...acc, memberNo: error };
        if (error.includes('Sub-division')) return { ...acc, subDivision: error };
        return acc;
      }, {} as Record<string, string>);
      
      setErrors(fieldErrors);
      return false;
    }
    
    setErrors({});
    return true;
  }, [formData]);

  // Update any top-level field with validation
  const updateField = useCallback(<K extends keyof DividendFormData>(
    field: K,
    value: DividendFormData[K]
  ) => {
    // Run field-level validation
    validateField(field, value);
    
    setFormData((prev: DividendFormData) => ({
      ...prev,
      [field]: value,
    }));
  }, []);

  // Update cheque details with type safety
  const updateChequeDetails = useCallback(<K extends keyof ChequeDetails>(
    field: K,
    value: ChequeDetails[K]
  ) => {
    setFormData((prev: DividendFormData) => ({
      ...prev,
      chequeDetails: {
        ...prev.chequeDetails,
        [field]: value,
      },
    }));
  }, []);

  // Add a new dividend record with validation
  const addDividendRecord = useCallback(() => {
    setFormData((prev: DividendFormData) => {
      // Validate last record before adding a new one
      const lastRecord = prev.dividendRecords[prev.dividendRecords.length - 1];
      if (lastRecord && (!lastRecord.wrNo.trim() || lastRecord.balance <= 0)) {
        // Don't add a new record if the last one is incomplete
        return prev;
      }
      
      return {
        ...prev,
        dividendRecords: [...prev.dividendRecords, createDefaultRecord()],
      };
    });
  }, []);

  // Update a specific dividend record with type safety
  const updateDividendRecord = useCallback((
    index: number, 
    field: keyof Omit<DividendRecord, 'id'>, // Don't allow updating ID
    value: string | number
  ) => {
    setFormData((prev: DividendFormData) => {
      const updatedRecords = [...prev.dividendRecords];
      const currentRecord = updatedRecords[index];
      if (!currentRecord) return prev;
      
      // Parse numeric values
      const parsedValue = typeof value === 'string' 
        ? field === 'wrNo' 
          ? value 
          : safeParseNumber(value, 0)
        : value;
      
      // Create a new record with the updated field
      const updatedRecord: DividendRecord = {
        ...currentRecord,
        [field]: parsedValue,
      };

      // Recalculate dividend if balance or rate changes
      if (field === 'balance' || field === 'rate') {
        updatedRecord.dividend = (Number(updatedRecord.balance) * Number(updatedRecord.rate)) / 100;
      }

      updatedRecords[index] = updatedRecord;

      return {
        ...prev,
        dividendRecords: updatedRecords,
      };
    });
  }, []);

  // Remove a dividend record with validation
  const removeDividendRecord = useCallback((index: number) => {
    if (index < 0 || formData.dividendRecords.length <= 1) return;
    
    setFormData(prev => ({
      ...prev,
      dividendRecords: prev.dividendRecords.filter((_, i) => i !== index)
    }));
  }, []);

  // Calculate dividend for a specific record
  const calculateDividend = useCallback((index: number) => {
    setFormData(prev => {
      const records = [...prev.dividendRecords];
      const record = records[index];
      if (!record) return prev;
      
      const balance = Number(record.balance) || 0;
      const rate = Number(record.rate) || 0;
      
      // Only update the dividend field, keeping other fields as they are
      records[index] = {
        ...record,
        dividend: (balance * rate) / 100
      };
      
      return { ...prev, dividendRecords: records };
    });
  }, []);

  // Reset form to initial state
  const resetForm = useCallback(() => {
    setFormData(initialData ? {
      ...initialDividendData,
      ...initialData,
      dividendRecords: initialData.dividendRecords?.length 
        ? initialData.dividendRecords 
        : [createDefaultRecord()],
    } : initialDividendData);
    setErrors({});
  }, []);

  // Create a form data object that includes the totalDividend
  const formDataWithTotal = useMemo(() => ({
    ...formData,
    totalDividend,
  }), [formData, totalDividend]);

  return {
    formData: formDataWithTotal,
    errors,
    validateForm,
    updateField,
    updateChequeDetails,
    addDividendRecord,
    updateDividendRecord,
    removeDividendRecord,
    calculateDividend,
    resetForm,
  };
};

export type UseDividendFormReturn = ReturnType<typeof useDividendForm>;
