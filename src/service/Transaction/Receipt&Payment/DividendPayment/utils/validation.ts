import type { DividendFormData, DividendRecord } from '../types/dividend.types';

export interface ValidationResult {
  isValid: boolean;
  errors: string[];
}

/**
 * Validates the dividend form data
 * @param formData The form data to validate
 * @returns Validation result with errors if any
 */
export const validateDividendForm = (formData: DividendFormData): ValidationResult => {
  const errors: string[] = [];

  // Validate member information
  if (!formData.memberNo.trim()) {
    errors.push('Member number is required');
  }

  if (!formData.subDivision.trim()) {
    errors.push('Sub-division is required');
  }

  // Validate payment details based on payment mode
  if (formData.paymentMode === 'bank') {
    if (!formData.chequeDetails.chequeNo.trim()) {
      errors.push('Cheque number is required for bank payment');
    }
    if (!formData.chequeDetails.bank.trim()) {
      errors.push('Bank name is required for bank payment');
    }
  }

  // Validate dividend records
  formData.dividendRecords.forEach((record: DividendRecord, index: number) => {
    if (!record.wrNo.trim()) {
      errors.push(`WR Number is required for record ${index + 1}`);
    }
    if (record.balance <= 0) {
      errors.push(`Balance must be greater than 0 for record ${index + 1}`);
    }
    if (record.rate < 0) {
      errors.push(`Rate cannot be negative for record ${index + 1}`);
    }
  });

  // Validate total dividend matches actual amount if provided
  if (formData.actualAmount > 0 && !isAmountsMatching(formData.totalDividend, formData.actualAmount)) {
    errors.push('Total dividend amount does not match the actual amount');
  }

  return {
    isValid: errors.length === 0,
    errors
  };
};

/**
 * Formats a number as currency string
 * @param value The numeric value to format
 * @returns Formatted currency string
 */
export const formatCurrency = (value: number): string => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(value);
};

/**
 * Formats a date string to a readable format
 * @param dateString The date string to format
 * @returns Formatted date string (e.g., '01 Jan 2023')
 */
export const formatDate = (dateString: string): string => {
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) {
      throw new Error('Invalid date');
    }
    return date.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  } catch (error) {
    console.error('Error formatting date:', error);
    return 'Invalid date';
  }
};

/**
 * Checks if two amounts are equal within a small tolerance
 * @param amount1 First amount to compare
 * @param amount2 Second amount to compare
 * @param tolerance Allowed difference between amounts (default: 0.01)
 * @returns True if amounts are considered equal within tolerance
 */
export const isAmountsMatching = (amount1: number, amount2: number, tolerance = 0.01): boolean => {
  return Math.abs(amount1 - amount2) <= tolerance;
};

/**
 * Parses a string value to a number, handling empty strings and invalid numbers
 * @param value The string value to parse
 * @param defaultValue The default value to return if parsing fails (default: 0)
 * @returns Parsed number or default value
 */
export const safeParseNumber = (value: string, defaultValue = 0): number => {
  if (value === '') return defaultValue;
  const parsed = parseFloat(value);
  return isNaN(parsed) ? defaultValue : parsed;
};
