import { useState, useCallback } from 'react';
import { message } from 'antd';
import { validateFDInterestVoucherForm } from '../utils/validation';
import { apiService } from '../../../../../services/api';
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

  const handlePrint = useCallback(async () => {
    if (!validateForm()) return;
    try {
      const payload = {
        ...formData.fdVoucher,
        ...formData.fdDetails,
        fdOption: formData.fdOption,
        totalAmount: formData.totalAmount,
        transDate: new Date()
      };
      const res = await apiService.createInterestVoucher(payload);
      if (res.success) {
        message.success('FD Interest Voucher posted successfully');
        resetForm();
      } else {
        message.error((res as any).message || 'Failed to post voucher');
      }
    } catch (err: any) {
      message.error(err.message || 'Error posting voucher');
    }
  }, [formData, validateForm, resetForm]);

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
