// hook/usePaymentVoucher.ts

import { useState, useCallback, useMemo } from 'react';
import { PaymentVoucherData, RowData, PaymentVoucherHookReturn } from '../interface/PaymentVoucherInterfaces';

export const usePaymentVoucher = (): PaymentVoucherHookReturn => {
    const [formData, setFormData] = useState<PaymentVoucherData>({
        voucherNo: '',
        transDate: '01-Apr-2015', // Default value from original file
        paymentType: 'payment',
        memberNo: '',
        officeNo: '',
        narration: ''
    });

    const [rows, setRows] = useState<RowData[]>([]);

    const totalAmount = useMemo(() => {
        return rows.reduce((acc, row) => acc + Number(row.amount || 0), 0);
    }, [rows]);

    const updateFormData = useCallback((field: keyof PaymentVoucherData, value: any) => {
        setFormData(prev => ({
            ...prev,
            [field]: value
        }));
    }, []);

    const addRow = useCallback(() => {
        const newRow: RowData = {
            id: Date.now().toString(),
            code: '',
            name: '',
            amount: '',
            rdNo: ''
        };
        setRows(prev => [...prev, newRow]);
    }, []);

    const updateRow = useCallback((id: string, field: keyof RowData, value: string) => {
        setRows(prev => prev.map(row =>
            row.id === id ? { ...row, [field]: value } : row
        ));
    }, []);

    const removeRow = useCallback((id: string) => {
        setRows(prev => prev.filter(row => row.id !== id));
    }, []);

    const handleSave = useCallback(() => {
        console.log('Saving Payment Voucher:', { formData, rows });
        alert("Payment Voucher Saved Successfully: " + formData.voucherNo);
    }, [formData, rows]);

    const handleClear = useCallback(() => {
        setFormData({
            voucherNo: '',
            transDate: '01-Apr-2015',
            paymentType: 'payment',
            memberNo: '',
            officeNo: '',
            narration: ''
        });
        setRows([]);
    }, []);

    const handleExit = useCallback(() => {
        if (window.electron?.ipcRenderer) {
            window.electron.ipcRenderer.send('close-window');
        }
    }, []);

    return {
        formData,
        rows,
        totalAmount,
        updateFormData,
        addRow,
        updateRow,
        removeRow,
        handleSave,
        handleClear,
        handleExit
    };
};
