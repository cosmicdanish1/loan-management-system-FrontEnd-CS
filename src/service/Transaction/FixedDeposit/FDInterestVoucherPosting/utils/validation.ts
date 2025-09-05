import type { FDInterestVoucherFormData } from '../types/fdInterestVoucher.types';

export interface ValidationResult {
  isValid: boolean;
  errors: string[];
}

/**
 * Validates the FD Interest Voucher form data
 */
export const validateFDInterestVoucherForm = (formData: FDInterestVoucherFormData): ValidationResult => {
  const errors: string[] = [];
  const { fdVoucher, fdDetails } = formData;

  if (!fdVoucher.memberNo?.trim()) {
    errors.push('Member number is required');
  }

  if (!fdVoucher.certNo?.trim()) {
    errors.push('Certificate number is required');
  }

  if (!fdVoucher.accNo?.trim()) {
    errors.push('Account number is required');
  }

  if (!fdVoucher.officeNo?.trim()) {
    errors.push('Office number is required');
  }

  if (formData.fdOption === 'interest' && !fdDetails.rate) {
    errors.push('Interest rate is required');
  }

  if (formData.fdOption === 'payment' && !fdDetails.intPaymentMode) {
    errors.push('Interest payment mode is required');
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};

/**
 * Safely parses a numeric value from a string
 */
export const safeParseNumber = (value: string | number, defaultValue = 0): number => {
  if (typeof value === 'number') return value;
  if (!value) return defaultValue;
  
  const parsed = parseFloat(value);
  return isNaN(parsed) ? defaultValue : parsed;
};
