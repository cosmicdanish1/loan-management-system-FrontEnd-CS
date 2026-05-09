import { useState, useCallback, useMemo, useEffect } from 'react';
import { message } from 'antd';
import dayjs from 'dayjs';
import { apiService } from '../../../../../services/api';
import { PaymentVoucherData, RowData, PaymentVoucherHookReturn } from '../interface/PaymentVoucherInterfaces';
const emptyForm = (): PaymentVoucherData => ({
  voucherNo: '',
  transDate: dayjs().format('YYYY-MM-DD'),
  paymentType: 'payment',
  memberNo: '',
  memberName: '',
  officeNo: '',
  narration: '',
});

const newRow = (): RowData => ({
  id: Date.now().toString() + Math.random().toString(36).slice(2),
  code: '',
  name: '',
  amount: '',
  rdSrNo: '',
});

export const usePaymentVoucher = (): PaymentVoucherHookReturn => {
  const [formData, setFormData] = useState<PaymentVoucherData>(emptyForm());
  const [rows, setRows] = useState<RowData[]>([newRow()]);
  const [bankHeads, setBankHeads] = useState<{ code: string; name: string }[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [lastSaved, setLastSaved] = useState<{ voucherNo: string; memberNo: string; memberName: string; total: number; transDate: string } | null>(null);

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
    rows.reduce((s, r) => s + (parseFloat(r.amount) || 0), 0),
    [rows]
  );

  const updateField = useCallback((field: keyof PaymentVoucherData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  }, []);

  const handleMemberSelect = useCallback((memberNo: string, memberData?: any) => {
    const actualNo = memberData?.memberNo || memberNo;
    setFormData(prev => ({
      ...prev,
      memberNo: actualNo,
      memberName: memberData?.memberName || '',
      officeNo: memberData?.officeNo?.toString() || prev.officeNo,
    }));
  }, []);

  const addRow = useCallback(() => {
    setRows(prev => [...prev, newRow()]);
  }, []);

  const updateRow = useCallback((id: string, field: keyof RowData, value: string) => {
    setRows(prev => prev.map(r => r.id === id ? { ...r, [field]: value } : r));
  }, []);

  const removeRow = useCallback((id: string) => {
    setRows(prev => prev.filter(r => r.id !== id));
  }, []);

  const handleSave = useCallback(async () => {
    if (!formData.memberNo) { message.warning('Please enter Member No'); return; }
    const validRows = rows.filter(r => r.code && parseFloat(r.amount) > 0);
    if (validRows.length === 0) { message.warning('Please add at least one row with code and amount'); return; }
    if (totalAmount <= 0) { message.warning('Total amount must be greater than zero'); return; }

    setIsLoading(true);
    try {
      // Payment voucher: DR bank account for each row
      // Each row has a code (head code) and amount
      const payload = {
        memberNo: parseInt(formData.memberNo),
        voucherNo: formData.voucherNo || '',
        transDate: formData.transDate,
        paymentType: formData.paymentType,
        officeNo: formData.officeNo,
        narration: formData.narration,
        rows: validRows.map(r => ({
          code: r.code,
          name: r.name,
          amount: parseFloat(r.amount) || 0,
          rdSrNo: r.rdSrNo,
        })),
      };

      const response = await apiService.savePaymentVoucher(payload);
      if (response.success) {
        const result = response.data;
        message.success(result?.message || `Payment voucher ${result?.voucherNo} saved`);
        // Store last saved info for display
        setLastSaved({
          voucherNo: result?.voucherNo || '',
          memberNo: formData.memberNo,
          memberName: formData.memberName,
          total: totalAmount,
          transDate: formData.transDate,
        });
        setFormData(emptyForm());
        setRows([newRow()]);
      } else {
        message.error(response.error || 'Failed to save payment voucher');
      }
    } catch (err: any) {
      message.error(err.message || 'An error occurred');
    } finally {
      setIsLoading(false);
    }
  }, [formData, rows, totalAmount]);

  const handleClear = useCallback(() => {
    setFormData(emptyForm());
    setRows([newRow()]);
    setLastSaved(null);
  }, []);

  const handleExit = useCallback(() => {
    if ((window as any).electron?.ipcRenderer) {
      (window as any).electron.ipcRenderer.send('close-window');
    }
  }, []);

  return {
    formData, rows, totalAmount, bankHeads,
    lastSaved,
    updateField, handleMemberSelect,
    addRow, updateRow, removeRow,
    handleSave, handleClear, handleExit,
    isLoading,
  };
};
