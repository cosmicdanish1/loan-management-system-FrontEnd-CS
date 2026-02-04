// hook/useJournalTransfer.ts

import { useState, useCallback, useMemo } from 'react';
import { message, Modal } from 'antd';
import {
    JournalTransferData,
    JournalTransferHookReturn,
    JournalEntry
} from '../interface/JournalTransferInterfaces';
import { apiService } from '../../../../services/api';

export const useJournalTransfer = (): JournalTransferHookReturn => {
    const [formData, setFormData] = useState<JournalTransferData>({
        voucherNo: 'AUTO',
        transferType: 'headToHead',
        narration: 'Journal Transfer Entry',
        chequeNo: ''
    });

    const [data, setData] = useState<JournalEntry[]>([
        { key: '1', mbno: '', name: '', code: '', accountName: '', debit: '', credit: '', rdSdSrNo: '' },
        { key: '2', mbno: '', name: '', code: '', accountName: '', debit: '', credit: '', rdSdSrNo: '' }
    ]);

    const [isLoading, setIsLoading] = useState(false);

    const totalDebit = useMemo(() =>
        data.reduce((sum, row) => sum + (parseFloat(row.debit as string) || 0), 0)
        , [data]);

    const totalCredit = useMemo(() =>
        data.reduce((sum, row) => sum + (parseFloat(row.credit as string) || 0), 0)
        , [data]);

    const updateField = useCallback((field: keyof JournalTransferData, value: any) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    }, []);

    const addRow = useCallback(() => {
        const newKey = (data.length + 1).toString();
        setData(prev => [...prev, {
            key: newKey, mbno: '', name: '', code: '', accountName: '', debit: '', credit: '', rdSdSrNo: ''
        }]);
    }, [data.length]);

    const removeRow = useCallback((key: string) => {
        if (data.length <= 2) {
            message.warning('Minimum 2 rows required for a journal entry');
            return;
        }
        setData(prev => prev.filter(row => row.key !== key));
    }, [data.length]);

    const updateRow = useCallback((key: string, field: keyof JournalEntry, value: any) => {
        setData(prev => prev.map(row =>
            row.key === key ? { ...row, [field]: value } : row
        ));

        // Logic for fetching member/head details could be added here on field change
    }, []);

    const handleSave = async () => {
        if (Math.abs(totalDebit - totalCredit) > 0.01) {
            message.error(`Balanced entry required. Imbalance: ₹${Math.abs(totalDebit - totalCredit).toFixed(2)}`);
            return;
        }

        if (totalDebit <= 0) {
            message.error('Entry amount must be greater than zero');
            return;
        }

        const validRows = data.filter(r => (parseFloat(r.debit as string) || 0) > 0 || (parseFloat(r.credit as string) || 0) > 0);

        const payload = {
            transferType: formData.transferType,
            narration: formData.narration,
            chequeNo: formData.chequeNo,
            rows: validRows.map(r => ({
                mbno: r.mbno ? parseInt(r.mbno) : undefined,
                code: r.code,
                debit: parseFloat(r.debit as string) || 0,
                credit: parseFloat(r.credit as string) || 0,
                narration: r.narration,
                rdSdSrNo: r.rdSdSrNo
            }))
        };

        Modal.confirm({
            title: 'Confirm Journal Posting',
            content: `Post journal entry for ₹${totalDebit.toLocaleString()}?`,
            onOk: async () => {
                setIsLoading(true);
                try {
                    const res = await apiService.postJournalTransaction(payload);
                    if (res.success) {
                        message.success(res.message || 'Journal Entry posted successfully!');
                        handleReset();
                    } else {
                        message.error(res.message || 'Posting failed');
                    }
                } catch (error: any) {
                    message.error(error.message || 'An error occurred during posting');
                } finally {
                    setIsLoading(false);
                }
            }
        });
    };

    const handleReset = useCallback(() => {
        setFormData({
            voucherNo: 'AUTO',
            transferType: 'headToHead',
            narration: 'Journal Transfer Entry',
            chequeNo: ''
        });
        setData([
            { key: '1', mbno: '', name: '', code: '', accountName: '', debit: '', credit: '', rdSdSrNo: '' },
            { key: '2', mbno: '', name: '', code: '', accountName: '', debit: '', credit: '', rdSdSrNo: '' }
        ]);
    }, []);

    const handleExit = useCallback(() => {
        if ((window as any).electron?.ipcRenderer) {
            (window as any).electron.ipcRenderer.send('close-window');
        }
    }, []);

    return {
        formData,
        totalDebit,
        totalCredit,
        data,
        isLoading,
        updateField,
        updateRow,
        addRow,
        removeRow,
        handleSave,
        handleReset,
        handleExit,
    };
};
