// hook/useReceipt.ts

import { useState, useCallback } from 'react';
import dayjs from 'dayjs';
import {
    ReceiptData,
    ReceiptHookReturn,
    ReceiptEntry
} from '../interface/ReceiptInterfaces';

export const useReceipt = (): ReceiptHookReturn => {
    const [formData, setFormData] = useState<ReceiptData>({
        receiptType: 'receipt',
        memberNo: '',
        office: '',
        selectedMonth: 'APR',
        selectedYear: '2015',
        paymentMode: 'cash',
        chequeDate: dayjs('2015-04-01'),
        chequeNo: '',
        bankName: '',
        customerBankName: '',
        narration: ''
    });

    const [flnBal] = useState(0.00);
    const [elnBal] = useState(0.00);
    const [flnBalIntl] = useState(0.00);
    const [actualAmount] = useState(0.00);
    const [bankBalance] = useState(0);
    const data: ReceiptEntry[] = [];

    const updateField = useCallback((field: keyof ReceiptData, value: any) => {
        setFormData(prev => ({
            ...prev,
            [field]: value
        }));
    }, []);

    const handleSave = useCallback(() => {
        console.log('Save receipt', formData);
        alert('Receipt saved successfully!');
    }, [formData]);

    const handleCancel = useCallback(() => {
        console.log('Cancel receipt');
    }, []);

    const handleExit = useCallback(() => {
        if (window.electron?.ipcRenderer) {
            window.electron.ipcRenderer.send('close-window');
        }
    }, []);

    return {
        formData,
        flnBal,
        elnBal,
        flnBalIntl,
        actualAmount,
        bankBalance,
        data,
        updateField,
        handleSave,
        handleCancel,
        handleExit,
    };
};
