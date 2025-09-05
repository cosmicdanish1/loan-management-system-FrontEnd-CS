import type { FixedDepositFormData } from '../types/fixedDeposit.types';

export interface ValidationResult {
  isValid: boolean;
  errors: string[];
}
/**
 * Safely parses a numeric value from a string
 */
export const safeParseNumber = (value: string | number, defaultValue: number = 0): number => {
  if (typeof value === 'number') return value;
  if (!value) return defaultValue;
  
  const parsed = parseFloat(value);
  return isNaN(parsed) ? defaultValue : parsed;
};

/**
 * Validates the fixed deposit form data
 */
export const validateFixedDepositForm = (formData: FixedDepositFormData): ValidationResult => {
  const errors: string[] = [];
  
  if (!formData.memberNo?.trim()) {
    errors.push('Member number is required');
  }
  
  if (!formData.accountNumber?.trim()) {
    errors.push('Account number is required');
  }
  
  const depositAmount = safeParseNumber(formData.depositAmount);
  if (depositAmount <= 0) {
    errors.push('Deposit amount must be greater than 0');
  }
  
  if (!formData.depositPeriod) {
    errors.push('Deposit period is required');
  } else {
    const period = parseInt(formData.depositPeriod);
    if (isNaN(period) || period <= 0) {
      errors.push('Invalid deposit period');
    }
  }
  
  const interestRate = safeParseNumber(formData.interestRate);
  if (interestRate <= 0) {
    errors.push('Interest rate must be greater than 0');
  }
  
  if (!formData.depositDate) {
    errors.push('Deposit date is required');
  } else {
    const depositDate = new Date(formData.depositDate);
    if (isNaN(depositDate.getTime())) {
      errors.push('Invalid deposit date');
    }
  }
  
  return {
    isValid: errors.length === 0,
    errors,
  };
};
