// hook/useFDWithdrawalInterestPayment.ts

import { useState, useCallback } from 'react';
import dayjs from 'dayjs';
import {
    FDWithdrawalData,
    FDWithdrawalHookReturn,
    FDEntry
} from '../interface/FDWithdrawalInterestPaymentInterfaces';

export const useFDWithdrawalInterestPayment = (): FDWithdrawalHookReturn => {
    const [formData, setFormData] = useState<FDWithdrawalData>({
        voucherNo: '',
        fdOption: 'interest',
        memberNo: '',
        certNo: '',
        officeNo: '',
        fdCertNo: '',
        depositDate: '',
        rate: '',
        depositUnit: '',
        depPer: '',
        maturityDate: '',
        fdInterest: '',
        lastIntPaidDate: '',
        fdAmount: '',
        interestPaid: '',
        intPaymentMode: '',
        maturityAmount: '',
        paymentMode: 'cash',
        chequeDate: dayjs('2015-04-01'),
        chequeNo: '',
        bankName: '',
        narration: ''
    });

    const [actualAmount] = useState(0);
    const [bankBalance] = useState(0);
    const data: FDEntry[] = [];

    const updateField = useCallback((field: keyof FDWithdrawalData, value: any) => {
        setFormData(prev => ({
            ...prev,
            [field]: value
        }));
    }, []);

    const handleSave = useCallback(() => {
        console.log('Save FD Withdrawal/Interest Payment', formData);
        alert('Transaction saved successfully!');
    }, [formData]);

    const handleReset = useCallback(() => {
        if (window.confirm('Are you sure you want to reset the form? All changes will be lost.')) {
            setFormData(prev => ({
                ...prev,
                voucherNo: '',
                fdOption: 'interest',
                memberNo: '',
                certNo: '',
                officeNo: '',
                fdCertNo: '',
                depositDate: '',
                rate: '',
                depositUnit: '',
                depPer: '',
                maturityDate: '',
                fdInterest: '',
                lastIntPaidDate: '',
                fdAmount: '',
                interestPaid: '',
                intPaymentMode: '',
                maturityAmount: '',
                paymentMode: 'cash',
                chequeDate: dayjs('2015-04-01'),
                chequeNo: '',
                bankName: '',
                narration: ''
            }));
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
