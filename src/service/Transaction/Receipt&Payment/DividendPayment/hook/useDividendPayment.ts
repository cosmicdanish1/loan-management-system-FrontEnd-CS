// hook/useDividendPayment.ts

import { useState, useCallback } from 'react';
import dayjs from 'dayjs';
import {
    DividendPaymentData,
    DividendPaymentHookReturn,
    DividendEntry
} from '../interface/DividendPaymentInterfaces';

export const useDividendPayment = (): DividendPaymentHookReturn => {
    const [formData, setFormData] = useState<DividendPaymentData>({
        memberNo: '',
        subDivision: '',
        paymentMode: 'cash',
        chequeDate: dayjs('2015-04-01'),
        chequeNo: '',
        bankName: '',
        narration: ''
    });

    const [actualAmount] = useState(0);
    const [bankBalance] = useState(0);
    const data: DividendEntry[] = [];

    const updateField = useCallback((field: keyof DividendPaymentData, value: any) => {
        setFormData(prev => ({
            ...prev,
            [field]: value
        }));
    }, []);

    const handleSave = useCallback(() => {
        console.log('Save dividend payment', formData);
        alert('Dividend payment saved successfully!');
    }, [formData]);

    const handleReset = useCallback(() => {
        if (window.confirm('Are you sure you want to reset the form? All changes will be lost.')) {
            setFormData({
                memberNo: '',
                subDivision: '',
                paymentMode: 'cash',
                chequeDate: dayjs('2015-04-01'),
                chequeNo: '',
                bankName: '',
                narration: ''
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
        actualAmount,
        bankBalance,
        data,
        updateField,
        handleSave,
        handleReset,
        handleExit,
    };
};
