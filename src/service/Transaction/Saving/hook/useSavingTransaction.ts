// hook/useSavingTransaction.ts

import { useState, useCallback } from 'react';
import { message } from 'antd';
import dayjs from 'dayjs';
import {
    SavingTransactionData,
    SavingTransactionHookReturn
} from '../interface/SavingTransactionInterfaces';
import { apiService } from '../../../../services/api';

const emptyForm = (): SavingTransactionData => ({
    voucherNo: '',
    memberNo: '',
    memberName: '',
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

export const useSavingTransaction = (): SavingTransactionHookReturn => {
    const [formData, setFormData] = useState<SavingTransactionData>(emptyForm());
    const [accountBalance] = useState(0);
    const [isLoading, setIsLoading] = useState(false);
    const [lastSaved, setLastSaved] = useState<{ voucherNo: string; memberNo: string; memberName: string; amount: number; type: string } | null>(null);
    const data: any[] = [];

    const updateField = useCallback((field: keyof SavingTransactionData, value: any) => {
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

    const handleSave = useCallback(async () => {
        if (!formData.amount || parseFloat(formData.amount) <= 0) { message.warning('Please enter amount'); return; }
        if (!formData.narration) { message.warning('Please enter narration'); return; }

        setIsLoading(true);
        try {
            // Legacy pattern: CINH (Cash In Hand), code=A1001, mbno=0 (general cash)
            // Receipt = CR, Payment = DR
            const transType = formData.transactionType === 'deposit' ? 'CR' : 'DR';
            const modeOfPay = formData.paymentMode === 'cash' ? 'C' : formData.paymentMode === 'cheque' ? 'Q' : 'B';

            const payload = {
                memberNo: formData.memberNo ? parseInt(formData.memberNo) : 0,
                voucherNo: formData.voucherNo || '',
                transDate: formData.transactionDate ? dayjs(formData.transactionDate).format('YYYY-MM-DD') : dayjs().format('YYYY-MM-DD'),
                transType,
                amount: parseFloat(formData.amount),
                modeOfPay,
                narration: formData.narration,
            };

            const response = await apiService.saveSavingTransaction(payload);
            if (response.success) {
                const result = response.data;
                message.success(result?.message || `${formData.transactionType === 'deposit' ? 'Receipt' : 'Payment'} ${result?.voucherNo} saved`);
                setLastSaved({
                    voucherNo: result?.voucherNo || '',
                    memberNo: formData.memberNo || '0',
                    memberName: formData.memberName || '',
                    amount: parseFloat(formData.amount),
                    type: formData.transactionType,
                });
                setFormData(emptyForm());
            } else {
                message.error(response.error || 'Failed to save transaction');
            }
        } catch (err: any) {
            message.error(err.message || 'An error occurred');
        } finally {
            setIsLoading(false);
        }
    }, [formData]);

    const handleReset = useCallback(() => {
        setFormData(emptyForm());
        setLastSaved(null);
    }, []);

    const handleExit = useCallback(() => {
        if ((window as any).electron?.ipcRenderer) {
            (window as any).electron.ipcRenderer.send('close-window');
        }
    }, []);

    return {
        formData,
        accountBalance,
        data,
        isLoading,
        lastSaved,
        updateField,
        handleMemberSelect,
        handleSave,
        handleReset,
        handleExit,
    };
};
