// hooks.ts
import { useState, useCallback, useEffect } from 'react';
import type {
    CalculationData,
    DropdownOption,
    ValidationResult,
    CalculationResult,
    ValidationErrors
} from '../type/type';
import type { 
  UseInterestCalculatorReturn, 
  UseDropdownDataReturn, 
  UseFormValidationReturn 
} from '../interface/interfaces';

// Initial form data
const initialFormData: CalculationData = {
  selectedAccount: '',
  fromDate: '01-Apr-2024',
  toDate: '31-Mar-2025',
  rate: '',
  minInterestAmount: '',
  total: 0,
  postDate: '31-Mar-2025',
  postAmount: 0
};

// Custom hook for form validation
export const useFormValidation = (): UseFormValidationReturn => {
  const [errors, setErrors] = useState<ValidationErrors>({});

  const validateField = useCallback((field: keyof CalculationData, value: string | number): string | undefined => {
    switch (field) {
      case 'selectedAccount':
        return !value ? 'Please select an account' : undefined;
      case 'fromDate':
        return !value ? 'From date is required' : undefined;
      case 'toDate':
        return !value ? 'To date is required' : undefined;
      case 'rate':
        const rateNum = parseFloat(value as string);
        if (!value) return 'Rate is required';
        if (isNaN(rateNum) || rateNum < 0) return 'Please enter a valid rate';
        return undefined;
      case 'minInterestAmount':
        const minAmount = parseFloat(value as string);
        if (value && (isNaN(minAmount) || minAmount < 0)) {
          return 'Please enter a valid amount';
        }
        return undefined;
      case 'postDate':
        return !value ? 'Post date is required' : undefined;
      default:
        return undefined;
    }
  }, []);

  const validateForm = useCallback((data: CalculationData): ValidationResult => {
    const newErrors: ValidationErrors = {};
    let isValid = true;

    (Object.keys(data) as Array<keyof CalculationData>).forEach(key => {
      const error = validateField(key, data[key]);
      if (error) {
        newErrors[key as keyof ValidationErrors] = error;
        isValid = false;
      }
    });

    setErrors(newErrors);
    return { isValid, errors: newErrors };
  }, [validateField]);

  const clearErrors = useCallback(() => {
    setErrors({});
  }, []);

  const clearFieldError = useCallback((field: keyof CalculationData) => {
    setErrors(prev => {
      const { [field as keyof ValidationErrors]: _, ...rest } = prev;
      return rest;
    });
  }, []);

  return {
    errors,
    validateField,
    validateForm,
    clearErrors,
    clearFieldError
  };
};

// Custom hook for dropdown data
export const useDropdownData = (): UseDropdownDataReturn => {
  const [accountOptions, setAccountOptions] = useState<DropdownOption[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadAccountOptions = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const options: DropdownOption[] = [
        { value: '', label: 'Select Account' },
        { value: 'savings001', label: 'Savings Account - 001' },
        { value: 'current002', label: 'Current Account - 002' },
        { value: 'fixed003', label: 'Fixed Deposit - 003' },
        { value: 'recurring004', label: 'Recurring Deposit - 004' },
        { value: 'nri005', label: 'NRI Account - 005' }
      ];
      
      setAccountOptions(options);
    } catch (err) {
      setError('Failed to load account options');
      console.error('Error loading account options:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const refreshData = useCallback(async () => {
    await loadAccountOptions();
  }, [loadAccountOptions]);

  useEffect(() => {
    loadAccountOptions();
  }, [loadAccountOptions]);

  return {
    accountOptions,
    isLoading,
    error,
    refreshData
  };
};

// Main hook for interest calculator
export const useInterestCalculator = (initialData?: Partial<CalculationData>): UseInterestCalculatorReturn => {
  const [formData, setFormData] = useState<CalculationData>({
    ...initialFormData,
    ...initialData
  });
  const [isLoading, setIsLoading] = useState(false);
  
  const { errors, validateForm, clearFieldError } = useFormValidation();

  const updateField = useCallback((field: keyof CalculationData, value: string | number) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
    
    // Clear field error when user starts typing
    clearFieldError(field);
  }, [clearFieldError]);

  const resetForm = useCallback(() => {
    setFormData({ ...initialFormData, ...initialData });
  }, [initialData]);

  const calculateInterest = useCallback(async (): Promise<CalculationResult> => {
    setIsLoading(true);
    
    try {
      // Simulate API call for calculation
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const rate = parseFloat(formData.rate) || 0;
      const principal = 100000; // Mock principal amount
      const timeInYears = 1; // Mock time period
      
      const calculatedInterest = (principal * rate * timeInYears) / 100;
      const total = principal + calculatedInterest;
      
      const result: CalculationResult = {
        total: total,
        postAmount: calculatedInterest,
        transactions: [
          {
            id: '1',
            date: formData.fromDate,
            description: 'Opening Balance',
            amount: principal,
            balance: principal,
            interestEarned: 0
          },
          {
            id: '2',
            date: formData.toDate,
            description: 'Interest Credited',
            amount: calculatedInterest,
            balance: total,
            interestEarned: calculatedInterest
          }
        ]
      };

      // Update form with calculated values
      setFormData(prev => ({
        ...prev,
        total: result.total,
        postAmount: result.postAmount
      }));

      return result;
    } catch (error) {
      console.error('Error calculating interest:', error);
      throw new Error('Failed to calculate interest');
    } finally {
      setIsLoading(false);
    }
  }, [formData]);

  return {
    formData,
    updateField,
    resetForm,
    validateForm: () => validateForm(formData),
    calculateInterest,
    isLoading,
    errors
  };
};

// Hook for managing local storage
export const useLocalStorage = <T>(key: string, initialValue: T) => {
  const [storedValue, setStoredValue] = useState<T>(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.error(`Error reading localStorage key "${key}":`, error);
      return initialValue;
    }
  });

  const setValue = useCallback((value: T | ((val: T) => T)) => {
    try {
      const valueToStore = value instanceof Function ? value(storedValue) : value;
      setStoredValue(valueToStore);
      window.localStorage.setItem(key, JSON.stringify(valueToStore));
    } catch (error) {
      console.error(`Error setting localStorage key "${key}":`, error);
    }
  }, [key, storedValue]);

  return [storedValue, setValue] as const;
};