import { useState, useCallback, useMemo, useEffect } from 'react';
import dayjs from 'dayjs';
import { apiService } from '../../../../../services/api';
import { PaymentVoucherData, RowData, PaymentVoucherHookReturn } from '../interface/PaymentVoucherInterfaces';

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
    if (!formData.memberNo) {
      await showDialog('warning', 'Input Validation Error', 'Member Required', 'Please select a member before saving.');
      return;
    }
    // BUG FIX: validate transDate — empty string → Invalid Date in DB
    if (!formData.transDate) {
      await showDialog('warning', 'Input Validation Error', 'Date Required', 'Please select a transaction date.');
      return;
    }
    const validRows = rows.filter(r => r.code && parseFloat(r.amount) > 0);
    if (validRows.length === 0) {
      await showDialog('warning', 'Input Validation Error', 'No Valid Rows', 'Please add at least one row with a head code and amount greater than zero.');
      return;
    }
    if (totalAmount <= 0) {
      await showDialog('warning', 'Input Validation Error', 'Invalid Total Amount', 'Total payment amount must be greater than zero.');
      return;
    }

    setIsLoading(true);
    try {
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
        const vchr = result?.voucherNo || '—';
        await showDialog(
          'info',
          'electron-react-ts',
          'Payment Voucher Saved Successfully!',
          `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n` +
          `VOUCHER NO    : ${vchr}\n` +
          `MEMBER NO     : ${formData.memberNo} - ${formData.memberName || 'N/A'}\n` +
          `TRANS DATE    : ${formData.transDate}\n` +
          `TOTAL AMOUNT  : ₹${totalAmount.toLocaleString('en-IN')}\n` +
          `ROWS          : ${validRows.length}\n` +
          (formData.narration ? `NARRATION     : ${formData.narration}\n` : '') +
          `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n` +
          `✓ Saved to ledger\n` +
          `✓ Cash/Bank account credited`,
        );
        setLastSaved({
          voucherNo: vchr,
          memberNo: formData.memberNo,
          memberName: formData.memberName,
          total: totalAmount,
          transDate: formData.transDate,
        });
        setFormData(emptyForm());
        setRows([newRow()]);
      } else {
        // BUG FIX: was response.error — apiService returns response.message, not response.error
        await showDialog('error', 'Payment Voucher Error', 'Failed to Save Payment Voucher', response.message || 'An unexpected error occurred. Please try again.');
      }
    } catch (err: any) {
      await showDialog('error', 'System Connection Error', 'Unable to Connect to Server', `Technical details: ${err.message}`);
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
