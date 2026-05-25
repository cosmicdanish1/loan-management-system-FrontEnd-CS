import { useState, useCallback } from 'react';
import { validateFDInterestVoucherForm } from '../utils/validation';
import { apiService } from '../../../../../services/api';
import type {
  FDInterestVoucherFormData,
  FDVoucher,
  FDDetails,
  UseFDInterestVoucherReturn
} from '../types/fdInterestVoucher.types';

const showDialog = async (
  type: 'info' | 'warning' | 'error',
  title: string,
  msg: string,
  detail: string,
) => {
  if ((window as any).electronAPI?.showMessageBox) {
    await (window as any).electronAPI.showMessageBox({
      type, title, message: msg, detail, buttons: ['OK'], defaultId: 0,
    });
  } else {
    alert(`[${type.toUpperCase()}] ${msg}\n\n${detail}`);
  }
};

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
    if (!validateForm()) {
      await showDialog('warning', 'Input Validation Error', 'Form Incomplete', 'Please fill in all required fields before posting the interest voucher.');
      return;
    }

    // BUG FIX: Build the correct payload matching postFdInterestVoucher's expected shape.
    // Previously spread { ...fdVoucher, ...fdDetails, totalAmount, transDate: new Date() }
    // which sent wrong keys: accNo (not accountNumber), calcIntt (not interestAmount),
    // memberNo as string (backend expects number), and totalAmount always 0.
    // All critical fields arrived as undefined — ledger entries had null amounts.
    const interestAmount = parseFloat(formData.fdVoucher.calcIntt || formData.fdDetails.fdInterest || '0');
    if (interestAmount <= 0) {
      await showDialog('warning', 'Input Validation Error', 'Invalid Interest Amount', 'Calculated interest must be greater than zero before posting.');
      return;
    }

    const payload = {
      memberNo: parseInt(formData.fdVoucher.memberNo),       // must be number
      accountNumber: parseInt(formData.fdVoucher.accNo),     // accNo = fdmaster.account_number
      certNo: formData.fdVoucher.certNo,
      interestAmount,                                         // was calcIntt with wrong key name
      transDate: formData.fdVoucher.transDate || new Date().toISOString().split('T')[0],
      narration: formData.fdVoucher.narration || 'FD Interest Posted',
    };

    try {
      const res = await apiService.createInterestVoucher(payload);
      if (res.success) {
        const result = res.data;
        const vchr = result?.voucherNo || '—';
        await showDialog(
          'info',
          'electron-react-ts',
          'FD Interest Voucher Posted Successfully!',
          `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n` +
          `VOUCHER NO      : ${vchr}\n` +
          `MEMBER NO       : ${formData.fdVoucher.memberNo}\n` +
          `CERTIFICATE NO  : ${formData.fdVoucher.certNo}\n` +
          `ACCOUNT NO      : ${formData.fdVoucher.accNo}\n` +
          `INTEREST AMOUNT : ₹${interestAmount.toLocaleString('en-IN')}\n` +
          `TRANS DATE      : ${payload.transDate}\n` +
          `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n` +
          `✓ Ledger entries posted (CR A003 / DR interest expense)\n` +
          `✓ FD master updated (lastintpaydate, intpaid)`,
        );
        resetForm();
      } else {
        await showDialog('error', 'FD Interest Posting Error', 'Failed to Post Interest Voucher', res.message || 'An unexpected error occurred. Please try again.');
      }
    } catch (err: any) {
      await showDialog('error', 'System Connection Error', 'Unable to Connect to Server', `Technical details: ${err.message}`);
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
