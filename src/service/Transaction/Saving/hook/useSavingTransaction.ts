// hook/useSavingTransaction.ts

import { useState, useCallback } from 'react';
import dayjs from 'dayjs';
import {
    SavingTransactionData,
    SavingTransactionHookReturn
} from '../interface/SavingTransactionInterfaces';

export const useSavingTransaction = (): SavingTransactionHookReturn => {
    const [formData, setFormData] = useState<SavingTransactionData>({
        voucherNo: '',
        memberNo: '',
        accountNo: '',
        accountType: 'savings',
        transactionType: 'deposit',
        transactionDate: dayjs(),
        amount: '',
        narration: '',
        paymentMode: 'cash',
        chequeNo: '',
        chequeDate: dayjs(),
        bankName: ''
    });

    const [accountBalance] = useState(0); // This would typically come from an API
    const data: any[] = [];

    const updateField = useCallback((field: keyof SavingTransactionData, value: any) => {
        setFormData(prev => ({
            ...prev,
            [field]: value
        }));
    }, []);

    const handleSave = useCallback(() => {
        console.log('Save saving transaction', formData);
        alert('Transaction processed successfully!');
    }, [formData]);

    const handleReset = useCallback(() => {
        if (window.confirm('Are you sure you want to reset the form? All changes will be lost.')) {
            setFormData({
                voucherNo: '',
                memberNo: '',
                accountNo: '',
                accountType: 'savings',
                transactionType: 'deposit',
                transactionDate: dayjs(),
                amount: '',
                narration: '',
                paymentMode: 'cash',
                chequeNo: '',
                chequeDate: dayjs(),
                bankName: ''
            });
        }
    }, []);

    const handleExit = useCallback(() => {
        if (window.electron?.ipcRenderer) {
            window.electron.ipcRenderer.send('close-window');
        }
    }, []);

    return {
        formData,
        accountBalance,
        data,
        updateField,
        handleSave,
        handleReset,
        handleExit,
    };
};
