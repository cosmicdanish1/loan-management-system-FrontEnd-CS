import { useState } from 'react';
import { LoanFormData, UseLoanFormHook } from '../interfaces/NewLoanDisbursed.interface';

const useLoanForm = (): UseLoanFormHook => {
  const [formData, setFormData] = useState<LoanFormData>({
    accountType: 'EMERGENCY LOAN',
    fromDate: '23-Aug-2025',
    toDate: '23-Aug-2025',
    outputType: 'screen'
  });

  const updateFormData = (field: keyof LoanFormData, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const generateReport = () => {
    console.log('Generating Crystal Report with data:', formData);
    // Report generation logic would go here
  };

  const resetForm = () => {
    setFormData({
      accountType: 'EMERGENCY LOAN',
      fromDate: '23-Aug-2025',
      toDate: '23-Aug-2025',
      outputType: 'screen'
    });
  };

  return {
    formData,
    updateFormData,
    generateReport,
    resetForm
  };
};

export default useLoanForm;
