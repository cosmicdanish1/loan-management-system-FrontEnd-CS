import { useState, useCallback, useMemo, useEffect } from 'react';
import dayjs from 'dayjs';
import { message } from 'antd';
import { ReceiptData, ReceiptHookReturn, ReceiptRow } from '../interfaces/ReceiptInterfaces';
import { apiService } from '../../../../../services/api';

const emptyForm = (): ReceiptData => ({
  memberNo: '',
  memberName: '',
  voucherNo: '',
  transDate: dayjs().format('YYYY-MM-DD'),
  receiptType: 'receipt',
  officeNo: '',
  month: dayjs().format('MMM').toUpperCase(),
  year: dayjs().year().toString(),
  rlnBal: 0, rlnIntt: 0,
  elnBal: 0, elnIntt: 0,
  flnBal: 0, flnIntt: 0,
  bankBal: 0,
  modeOfPay: 'cash',
  bankCode: 'A1008',
  chequeDate: dayjs().format('YYYY-MM-DD'),
  chequeNo: '',
  bankName: '',
  customerBankName: '',
  narration: '',
  rows: [],
});

const newRow = (): ReceiptRow => ({
  id: Date.now().toString() + Math.random().toString(36).slice(2),
  code: '', accType: '', description: '', amount: '', rdSrNo: '',
});

export const useReceipt = (): ReceiptHookReturn => {
  const [formData, setFormData] = useState<ReceiptData>(emptyForm());
  const [bankHeads, setBankHeads] = useState<{ code: string; name: string }[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingMember, setIsLoadingMember] = useState(false);
  const [lastSaved, setLastSaved] = useState<{ voucherNo: string; memberNo: string; memberName: string; total: number } | null>(null);

  // Load bank head codes on mount
  useEffect(() => {
    apiService.get('/utilities/head-master')
      .then(response => {
        const all = Array.isArray(response.data) ? response.data : [];
        const banks = all
          .filter((h: any) => h.code && h.code.startsWith('A10'))
          .map((h: any) => ({ code: h.code, name: h.headName || h.head_name || h.code }));
        if (banks.length > 0) setBankHeads(banks);
        else setBankHeads([
          { code: 'A1008', name: 'CURRENT ACCOUNT PRAGTI MAHILA SAH.BANK' },
          { code: 'A1009', name: 'CURRENT ACCOUNT ANDHRA BANK' },
          { code: 'A1010', name: 'CURRENT ACCOUNT APEX BANK' },
          { code: 'A1011', name: 'CURRENT ACCOUNT SBI RAJHARA' },
          { code: 'A1012', name: 'CURRENT ACCOUNT SBI NANDINI' },
          { code: 'A1013', name: 'CURRENT ACCOUNT BANK OF BARODA' },
        ]);
      })
      .catch(() => {
        setBankHeads([
          { code: 'A1008', name: 'CURRENT ACCOUNT PRAGTI MAHILA SAH.BANK' },
          { code: 'A1009', name: 'CURRENT ACCOUNT ANDHRA BANK' },
          { code: 'A1010', name: 'CURRENT ACCOUNT APEX BANK' },
          { code: 'A1011', name: 'CURRENT ACCOUNT SBI RAJHARA' },
          { code: 'A1012', name: 'CURRENT ACCOUNT SBI NANDINI' },
          { code: 'A1013', name: 'CURRENT ACCOUNT BANK OF BARODA' },
        ]);
      });
  }, []);

  const totalAmount = useMemo(() =>
    formData.rows.reduce((s, r) => s + (parseFloat(r.amount) || 0), 0),
    [formData.rows]
  );

  const updateField = useCallback((field: keyof ReceiptData, value: any) => {
    setFormData(prev => {
      const updated = { ...prev, [field]: value };
      // When switching to General Receipt, clear member fields and set memberNo to '0'
      if (field === 'receiptType' && value === 'general') {
        updated.memberNo = '0';
        updated.memberName = '';
        updated.officeNo = '';
        updated.rlnBal = 0; updated.rlnIntt = 0;
        updated.elnBal = 0; updated.elnIntt = 0;
        updated.flnBal = 0; updated.flnIntt = 0;
      }
      // When switching away from General Receipt, clear the '0'
      if (field === 'receiptType' && value !== 'general' && prev.memberNo === '0') {
        updated.memberNo = '';
      }
      return updated;
    });
  }, []);

  // Load loan balances for a member
  const loadMemberBalances = useCallback(async (memberNo: string, memberName: string, officeNo: string) => {
    setIsLoadingMember(true);
    try {
      // Get loan balances from loan_master
      const response = await apiService.get(`/utilities/member/balance?memberNo=${memberNo}`);
      const data = response?.data;

      setFormData(prev => ({
        ...prev,
        memberNo,
        memberName,
        officeNo: officeNo || prev.officeNo,
        rlnBal: data?.rd_summary?.total_rd_deposited || 0,
        rlnIntt: 0,
        elnBal: 0,
        elnIntt: 0,
        flnBal: 0,
        flnIntt: 0,
      }));
    } catch {
      setFormData(prev => ({ ...prev, memberNo, memberName, officeNo: officeNo || prev.officeNo }));
    } finally {
      setIsLoadingMember(false);
    }
  }, []);

  const handleMemberSelect = useCallback((memberNo: string, memberData?: any) => {
    const actualNo = memberData?.memberNo || memberNo;
    const name = memberData?.memberName || '';
    const officeNo = memberData?.officeNo?.toString() || '';
    loadMemberBalances(actualNo, name, officeNo);
  }, [loadMemberBalances]);

  const addRow = useCallback(() => {
    setFormData(prev => ({ ...prev, rows: [...prev.rows, newRow()] }));
  }, []);

  const updateRow = useCallback((id: string, field: keyof ReceiptRow, value: string) => {
    setFormData(prev => ({
      ...prev,
      rows: prev.rows.map(r => r.id === id ? { ...r, [field]: value } : r)
    }));
  }, []);

  const removeRow = useCallback((id: string) => {
    setFormData(prev => ({ ...prev, rows: prev.rows.filter(r => r.id !== id) }));
  }, []);

  const handleSave = useCallback(async () => {
    if (!formData.memberNo) { message.warning('Please enter Member No'); return; }
    const validRows = formData.rows.filter(r => r.code && parseFloat(r.amount) > 0);
    if (validRows.length === 0) { message.warning('Please add at least one row with code and amount'); return; }

    setIsLoading(true);
    try {
      const payload = {
        memberNo: parseInt(formData.memberNo),
        voucherNo: formData.voucherNo || '',
        transDate: formData.transDate,
        modeOfPay: formData.modeOfPay === 'bank' ? 'B' : 'C',
        bankCode: formData.bankCode || 'A1008',
        narration: formData.narration || '',
        rows: validRows.map(r => ({
          code: r.code,
          accType: r.accType || 'OTH',
          amount: parseFloat(r.amount) || 0,
        })),
      };

      const response = await apiService.saveReceipt(payload);
      if (response.success) {
        const result = response.data;
        message.success(result?.message || `Receipt ${result?.voucherNo} saved`);
        setLastSaved({
          voucherNo: result?.voucherNo || '',
          memberNo: formData.memberNo,
          memberName: formData.memberName,
          total: totalAmount,
        });
        setFormData(emptyForm());
      } else {
        message.error(response.error || 'Failed to save receipt');
      }
    } catch (err: any) {
      message.error(err.message || 'An error occurred');
    } finally {
      setIsLoading(false);
    }
  }, [formData, totalAmount]);

  const handleCancel = useCallback(() => {
    setFormData(emptyForm());
    setLastSaved(null);
  }, []);

  const handleExit = useCallback(() => {
    if ((window as any).electron?.ipcRenderer) {
      (window as any).electron.ipcRenderer.send('close-window');
    }
  }, []);

  return {
    formData, totalAmount, bankHeads, lastSaved, isLoadingMember,
    updateField, handleMemberSelect,
    addRow, updateRow, removeRow,
    handleSave, handleCancel, handleExit,
    isLoading,
  };
};
