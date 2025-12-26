import { useState, useCallback } from 'react';
import type { FormData } from '../type/types';

export const useChangeLoanSuretyForm = () => {
  const [formData, setFormData] = useState<FormData>({
    loanType: '',
    memberNumber: '',
    office: '',
    loanCaseNo: '',
    sanctionDate: '',
    sanctionAmount: '',
    surety1: '',
    surety2: '',
  });

  const [errors, setErrors] = useState<Partial<Record<keyof FormData, string>>>({});

  const handleInputChange = useCallback((name: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Clear error when field is updated
    if (errors[name as keyof FormData]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[name as keyof FormData];
        return newErrors;
      });
    }
  }, [errors]);

  const validateForm = useCallback((): boolean => {
    const newErrors: Partial<Record<keyof FormData, string>> = {};
    
    if (!formData.loanType) newErrors.loanType = 'Loan type is required';
    if (!formData.memberNumber) newErrors.memberNumber = 'Member number is required';
    if (!formData.loanCaseNo) newErrors.loanCaseNo = 'Loan case number is required';
    if (!formData.sanctionDate) newErrors.sanctionDate = 'Sanction date is required';
    if (!formData.sanctionAmount) newErrors.sanctionAmount = 'Sanction amount is required';
    if (!formData.surety1) newErrors.surety1 = 'At least one surety is required';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [formData]);

  const handleSubmit = useCallback(() => {
    if (validateForm()) {
      console.log('Form submitted:', formData);
      // Handle form submission logic here
    }
  }, [formData, validateForm]);

  const resetForm = useCallback(() => {
    setFormData({
      loanType: '',
      memberNumber: '',
      office: '',
      loanCaseNo: '',
      sanctionDate: '',
      sanctionAmount: '',
      surety1: '',
      surety2: '',
    });
    setErrors({});
  }, []);

  const handleLookup = useCallback((fieldName: string) => {
    console.log(`Opening lookup for ${fieldName}`);
    // In a real application, this would open a lookup dialog or navigate to a lookup page
  }, []);

  return {
    formData,
    errors,
    handleInputChange,
    handleSubmit,
    resetForm,
    handleLookup,
  };
};
