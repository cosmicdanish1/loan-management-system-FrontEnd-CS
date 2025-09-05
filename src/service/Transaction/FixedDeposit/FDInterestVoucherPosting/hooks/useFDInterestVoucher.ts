import { useState, useCallback } from 'react';
import { validateFDInterestVoucherForm } from '../utils/validation';
import type { 
  FDInterestVoucherFormData, 
  FDVoucher, 
  FDDetails, 
  UseFDInterestVoucherReturn 
} from '../types/fdInterestVoucher.types';

const initialVoucher: FDVoucher = {
  voucherNo: '',
  transDate: new Date().toISOString().split('T')[0] || '',
  memberNo: '',
  certNo: '',
  accNo: '',
  officeNo: '',
  applRate: '',
  calcIntt: '',
  narration: '',
};

const initialDetails: FDDetails = {
  certNo: '',
  rate: '',
  depPer: '',
  fdInterest: '',
  fdAmount: '',
  intPaymentMode: '',
  depositDate: '',
  depositUnit: '',
  maturityDate: '',
  lastIntPaidDate: '',
  interestPaid: '',
  maturityAmount: '',
};

export const useFDInterestVoucher = (): UseFDInterestVoucherReturn => {
  const [formData, setFormData] = useState<FDInterestVoucherFormData>({
    fdVoucher: { ...initialVoucher },
    fdDetails: { ...initialDetails },
    totalAmount: 0,
    fdOption: 'interest',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const updateField = useCallback(<K extends keyof FDVoucher>(field: K, value: string) => {
    setFormData(prev => ({
      ...prev,
      fdVoucher: {
        ...prev.fdVoucher,
        [field]: value
      } as FDVoucher
    }));
  }, []);

  const updateFdDetails = useCallback(<K extends keyof FDDetails>(field: K, value: string) => {
    setFormData(prev => ({
      ...prev,
      fdDetails: {
        ...prev.fdDetails,
        [field]: value
      } as FDDetails
    }));
  }, []);

  const setFdOption = useCallback((option: 'interest' | 'payment') => {
    setFormData(prev => ({
      ...prev,
      fdOption: option
    }));
  }, []);

  const calculateInterest = useCallback((amount: number, rate: number, period: number): number => {
    return (amount * rate * period) / (12 * 100);
  }, []);

  const validateForm = useCallback((): boolean => {
    const validation = validateFDInterestVoucherForm(formData);
    
    if (validation.isValid) {
      setErrors({});
      return true;
    } else {
      const errorMap: Record<string, string> = {};
      validation.errors.forEach((error, index) => {
        errorMap[`error-${index}`] = error;
      });
      setErrors(errorMap);
      return false;
    }
  }, [formData]);

  const resetForm = useCallback(() => {
    setFormData({
      fdVoucher: { ...initialVoucher },
      fdDetails: { ...initialDetails },
      totalAmount: 0,
      fdOption: 'interest',
    });
    setErrors({});
  }, []);

  const handlePrint = useCallback(() => {
    if (validateForm()) {
      // TODO: Implement print functionality
      console.log('Printing voucher:', formData);
    }
  }, [formData, validateForm]);

  return {
    formData,
    errors,
    updateField,
    updateFdDetails,
    validateForm,
    resetForm,
    handlePrint,
    setFdOption,
  };
};
