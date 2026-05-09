// hook/useSavingTransaction.ts

import { useState, useCallback } from 'react';
import { message } from 'antd';
import dayjs from 'dayjs';
import {
    SavingTransactionData,
    TransactionHistoryRow,
    SavingTransactionHookReturn
} from '../interface/SavingTransactionInterfaces';
import { apiService } from '../../../../services/api';

const emptyForm = (): SavingTransactionData => ({
    voucherNo: '',
    accountNo: '',
    transDate: dayjs(),
    currentBalance: 0,
    minimumBalance: 0,
    unpassCr: 0,
    unpassDr: 0,
    availableBalance: 0,
    withdrawableBalance: 0,
    transactionType: 'deposit',
    amount: '',
    paymentMode: 'cash',
    actualAmount: 0,
    bankBal: 0,
    chequeDate: dayjs(),
    chequeNo: '',
    bankName: '',
    modeOfOperation: '',
    operators: '',
    narration: ''
});

export const useSavingTransaction = (): SavingTransactionHookReturn => {
    const [formData, setFormData] = useState<SavingTransactionData>(emptyForm());
    const [transactionHistory, setTransactionHistory] = useState<TransactionHistoryRow[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [isLoadingAccount, setIsLoadingAccount] = useState(false);
    const [lastSaved, setLastSaved] = useState<{ voucherNo: string; accountNo: string; amount: number; type: string } | null>(null);

    const updateField = useCallback((field: keyof SavingTransactionData, value: any) => {
        setFormData(prev => {
            const updated = { ...prev, [field]: value };
            // Calculate actual amount when amount changes
            if (field === 'amount') {
                updated.actualAmount = parseFloat(value) || 0;
            }
            return updated;
        });
    }, []);

    const handleAccountNoChange = useCallback(async (accountNo: string) => {
        if (!accountNo || accountNo.trim() === '') {
            setFormData(prev => ({ ...emptyForm(), transDate: prev.transDate, transactionType: prev.transactionType }));
            setTransactionHistory([]);
            return;
        }

        setIsLoadingAccount(true);
        try {
            // Fetch account details and transaction history
            const response = await apiService.getSavingAccountDetails(accountNo);
            if (response.success && response.data) {
                const account = response.data;
                setFormData(prev => ({
                    ...prev,
                    accountNo,
                    currentBalance: account.currentBalance || 0,
                    minimumBalance: account.minimumBalance || 0,
                    unpassCr: account.unpassCr || 0,
                    unpassDr: account.unpassDr || 0,
                    availableBalance: account.availableBalance || 0,
                    withdrawableBalance: account.withdrawableBalance || 0,
                    modeOfOperation: account.modeOfOperation || '',
                    operators: account.operators || '',
                }));
                setTransactionHistory(account.transactionHistory || []);
            } else {
                message.warning('Account not found');
                setFormData(prev => ({ ...emptyForm(), accountNo, transDate: prev.transDate, transactionType: prev.transactionType }));
                setTransactionHistory([]);
            }
        } catch (err: any) {
            message.error(err.message || 'Failed to fetch account details');
            setFormData(prev => ({ ...emptyForm(), accountNo, transDate: prev.transDate, transactionType: prev.transactionType }));
            setTransactionHistory([]);
        } finally {
            setIsLoadingAccount(false);
        }
    }, []);

    const handleSave = useCallback(async () => {
        if (!formData.accountNo) { message.warning('Please enter A/C No'); return; }
        if (!formData.amount || parseFloat(formData.amount) <= 0) { message.warning('Please enter amount'); return; }
        if (!formData.narration) { message.warning('Please enter narration'); return; }

        // Validate withdrawal
        if (formData.transactionType === 'withdrawal') {
            const amount = parseFloat(formData.amount);
            if (amount > formData.withdrawableBalance) {
                message.error(`Insufficient withdrawable balance. Available: ₹${formData.withdrawableBalance.toFixed(2)}`);
                return;
            }
        }

        setIsLoading(true);
        try {
            const payload = {
                accountNo: formData.accountNo,
                voucherNo: formData.voucherNo || '',
                transDate: formData.transDate ? dayjs(formData.transDate).format('YYYY-MM-DD') : dayjs().format('YYYY-MM-DD'),
                transactionType: formData.transactionType,
                amount: parseFloat(formData.amount),
                paymentMode: formData.paymentMode,
                chequeNo: formData.paymentMode === 'bank' ? formData.chequeNo : '',
                chequeDate: formData.paymentMode === 'bank' && formData.chequeDate ? dayjs(formData.chequeDate).format('YYYY-MM-DD') : null,
                bankName: formData.paymentMode === 'bank' ? formData.bankName : '',
                narration: formData.narration,
            };

            const response = await apiService.saveSavingTransaction(payload);
            if (response.success) {
                const result = response.data;
                message.success(result?.message || `${formData.transactionType === 'deposit' ? 'Deposit' : 'Withdrawal'} saved successfully`);
                setLastSaved({
                    voucherNo: result?.voucherNo || '',
                    accountNo: formData.accountNo,
                    amount: parseFloat(formData.amount),
                    type: formData.transactionType,
                });
                // Refresh account details
                await handleAccountNoChange(formData.accountNo);
                // Reset form but keep account
                setFormData(prev => ({
                    ...emptyForm(),
                    accountNo: prev.accountNo,
                    transDate: prev.transDate,
                    currentBalance: prev.currentBalance,
                    minimumBalance: prev.minimumBalance,
                    unpassCr: prev.unpassCr,
                    unpassDr: prev.unpassDr,
                    availableBalance: prev.availableBalance,
                    withdrawableBalance: prev.withdrawableBalance,
                    modeOfOperation: prev.modeOfOperation,
                    operators: prev.operators,
                }));
            } else {
                message.error(response.error || 'Failed to save transaction');
            }
        } catch (err: any) {
            message.error(err.message || 'An error occurred');
        } finally {
            setIsLoading(false);
        }
    }, [formData, handleAccountNoChange]);

    const handleReset = useCallback(() => {
        setFormData(emptyForm());
        setTransactionHistory([]);
        setLastSaved(null);
    }, []);

    const handleExit = useCallback(() => {
        if ((window as any).electron?.ipcRenderer) {
            (window as any).electron.ipcRenderer.send('close-window');
        }
    }, []);

    return {
        formData,
        transactionHistory,
        isLoading,
        isLoadingAccount,
        lastSaved,
        updateField,
        handleAccountNoChange,
        handleSave,
        handleReset,
        handleExit,
    };
};
