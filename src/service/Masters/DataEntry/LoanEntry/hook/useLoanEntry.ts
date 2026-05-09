// hook/useLoanEntry.ts

import { useState, useCallback } from 'react';
import { message } from 'antd';
import dayjs from 'dayjs';
import { LoanEntryData, LoanEntryHookReturn } from '../interface/LoanEntryInterfaces';
import { apiService } from '../../../../../services/api';

const emptyForm = (): LoanEntryData => ({
  memberNo: '', memberName: '',
  loanType: 'ALN',
  loanAmount: '', rate: '', noOfInstal: '', instalAmt: '',
  paymentDate: dayjs().format('YYYY-MM-DD'),
  purpose: '', penalRate: '2',
  g1MbNo: '', g1Name: '',
  g2MbNo: '', g2Name: '',
});

export const useLoanEntry = (): LoanEntryHookReturn => {
  const [formData, setFormData] = useState<LoanEntryData>(emptyForm());
  const [isLoading, setIsLoading] = useState(false);

  const updateField = useCallback((field: keyof LoanEntryData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  }, []);

  const handleMemberSelect = useCallback((memberNo: string, memberData?: any) => {
    const actualNo = memberData?.memberNo || memberNo;
    setFormData(prev => ({
      ...prev,
      memberNo: actualNo,
      memberName: memberData?.memberName || '',
    }));
  }, []);

  const handleG1Select = useCallback((memberNo: string, memberData?: any) => {
    const actualNo = memberData?.memberNo || memberNo;
    setFormData(prev => ({
      ...prev,
      g1MbNo: actualNo,
      g1Name: memberData?.memberName || '',
    }));
  }, []);

  const handleG2Select = useCallback((memberNo: string, memberData?: any) => {
    const actualNo = memberData?.memberNo || memberNo;
    setFormData(prev => ({
      ...prev,
      g2MbNo: actualNo,
      g2Name: memberData?.memberName || '',
    }));
  }, []);

  const handleSave = useCallback(async () => {
    if (!formData.memberNo) { message.warning('Please select a member'); return; }
    if (!formData.loanType) { message.warning('Please select loan type'); return; }
    if (!formData.loanAmount || parseFloat(formData.loanAmount) <= 0) { message.warning('Please enter loan amount'); return; }
    if (!formData.noOfInstal || parseInt(formData.noOfInstal) <= 0) { message.warning('Please enter number of installments'); return; }

    setIsLoading(true);
    try {
      const payload = {
        memberNo: parseInt(formData.memberNo),
        loanType: formData.loanType,
        loanAmount: parseFloat(formData.loanAmount) || 0,
        rate: parseFloat(formData.rate) || 0,
        noOfInstal: parseInt(formData.noOfInstal) || 0,
        instalAmt: parseFloat(formData.instalAmt) || 0,
        paymentDate: formData.paymentDate,
        purpose: formData.purpose,
        penalRate: parseFloat(formData.penalRate) || 0,
        g1MbNo: formData.g1MbNo ? parseInt(formData.g1MbNo) : 0,
        g2MbNo: formData.g2MbNo ? parseInt(formData.g2MbNo) : 0,
      };

      const response = await apiService.saveLoanEntry(payload);
      if (response.success) {
        const result = response.data;
        message.success(result?.message || `Loan saved. Case No: ${result?.loanCaseNo}`);
        setFormData(emptyForm());
      } else {
        message.error(response.error || 'Failed to save loan');
      }
    } catch (err: any) {
      message.error(err.message || 'An error occurred');
    } finally {
      setIsLoading(false);
    }
  }, [formData]);

  const handleClear = useCallback(() => {
    setFormData(emptyForm());
  }, []);

  const handleExit = useCallback(() => {
    if ((window as any).electron?.ipcRenderer) {
      (window as any).electron.ipcRenderer.send('close-window');
    }
  }, []);

  return {
    formData, updateField,
    handleMemberSelect, handleG1Select, handleG2Select,
    handleSave, handleClear, handleExit,
    isLoading,
  };
};
