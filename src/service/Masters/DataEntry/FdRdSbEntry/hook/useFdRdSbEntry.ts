// hook/useFdRdSbEntry.ts

import { useState, useCallback } from 'react';
import { message } from 'antd';
import dayjs from 'dayjs';
import { FdRdSbEntryData, FdRdSbEntryHookReturn, EntryType } from '../interface/FdRdSbEntryInterfaces';
import { apiService } from '../../../../../services/api';

const emptyForm = (entryType: EntryType = 'FD'): FdRdSbEntryData => ({
  entryType,
  memberNo: '',
  memberName: '',
  accountNo: '',
  accounts: [],
  transDate: dayjs().format('YYYY-MM-DD'),
  transType: 'CR',
  amount: '',
  receiptVchrNo: '',
  vchrType: 'R',
  modeOfPay: 'C',
  narration: '',
});

export const useFdRdSbEntry = (): FdRdSbEntryHookReturn => {
  const [formData, setFormData] = useState<FdRdSbEntryData>(emptyForm('FD'));
  const [isLoading, setIsLoading] = useState(false);

  const updateField = useCallback((field: keyof FdRdSbEntryData, value: any) => {
    setFormData(prev => {
      const updated = { ...prev, [field]: value };
      // When entry type changes, clear account-related fields and reload accounts
      if (field === 'entryType' && prev.memberNo) {
        updated.accountNo = '';
        updated.accounts = [];
        // Trigger account reload
        loadAccounts(prev.memberNo, value as EntryType);
      }
      return updated;
    });
  }, []);

  const loadAccounts = useCallback(async (memberNo: string, type: EntryType) => {
    if (!memberNo) return;
    try {
      const response = await apiService.getFdRdSbAccounts(memberNo, type);
      const raw = Array.isArray(response.data) ? response.data : [];
      const accounts = raw.map((a: any) => ({
        accountNo: a.accountNo?.toString() || '',
        certNo: a.certNo || '',
        amount: a.amount?.toString() || '0',
        label: `${a.accountNo} — ${a.certNo || ''} (₹${parseFloat(a.amount || 0).toLocaleString()})`
      }));
      setFormData(prev => ({ ...prev, accounts, accountNo: accounts.length === 1 ? accounts[0].accountNo : '' }));
    } catch (err) {
      console.error('[FdRdSbEntry] Failed to load accounts:', err);
    }
  }, []);

  const handleMemberSelect = useCallback(async (memberNo: string, memberData?: any) => {
    const actualNo = memberData?.memberNo || memberNo;
    const name = memberData?.memberName || '';

    setFormData(prev => ({
      ...prev,
      memberNo: actualNo,
      memberName: name,
      accountNo: '',
      accounts: [],
    }));

    if (actualNo) {
      await loadAccounts(actualNo, formData.entryType);
    }
  }, [formData.entryType, loadAccounts]);

  const handleSave = useCallback(async () => {
    if (!formData.memberNo) { message.warning('Please select a member'); return; }
    if (!formData.accountNo && formData.entryType === 'FD') { message.warning('Please select an FD account'); return; }
    if (!formData.amount || parseFloat(formData.amount) <= 0) { message.warning('Please enter a valid amount'); return; }
    if (!formData.transDate) { message.warning('Please select a transaction date'); return; }

    setIsLoading(true);
    try {
      const payload = {
        entryType: formData.entryType,
        memberNo: parseInt(formData.memberNo),
        // FD: use the selected FD account number; RD/SB: always 0 (legacy pattern)
        accountNo: formData.entryType === 'FD' && formData.accountNo ? parseInt(formData.accountNo) : 0,
        transDate: formData.transDate,
        transType: formData.transType,
        amount: parseFloat(formData.amount),
        receiptVchrNo: formData.receiptVchrNo,
        vchrType: formData.vchrType || 'R',
        modeOfPay: formData.modeOfPay || 'C',
        narration: formData.narration,
      };

      const response = await apiService.saveFdRdSbEntry(payload);
      if (response.success) {
        message.success(response.data?.message || `${formData.entryType} entry saved successfully`);
        // Clear form but keep entry type and member
        setFormData(prev => ({
          ...emptyForm(prev.entryType),
          memberNo: prev.memberNo,
          memberName: prev.memberName,
          accounts: prev.accounts,
        }));
      } else {
        message.error(response.error || 'Failed to save entry');
      }
    } catch (err: any) {
      message.error(err.message || 'An error occurred');
    } finally {
      setIsLoading(false);
    }
  }, [formData]);

  const handleClear = useCallback(() => {
    setFormData(emptyForm(formData.entryType));
  }, [formData.entryType]);

  const handleExit = useCallback(() => {
    if ((window as any).electron?.ipcRenderer) {
      (window as any).electron.ipcRenderer.send('close-window');
    }
  }, []);

  return {
    formData,
    updateField,
    handleMemberSelect,
    handleSave,
    handleClear,
    handleExit,
    isLoading,
  };
};
