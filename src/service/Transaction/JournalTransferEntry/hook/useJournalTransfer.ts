// hook/useJournalTransfer.ts

import { useState, useCallback, useMemo, useEffect } from 'react';
import { message, Modal } from 'antd';
import {
    JournalTransferData,
    JournalTransferHookReturn,
    JournalEntry
} from '../interface/JournalTransferInterfaces';
import { apiService } from '../../../../services/api';
import { API_ROUTES, API_BASE_URL } from '../../../../services/apiVersionConfig';

// Unique key generator to avoid duplicate keys when rows are added/removed
let rowKeyCounter = 0;
const generateRowKey = (): string => {
    rowKeyCounter += 1;
    return `jr_${Date.now()}_${rowKeyCounter}`;
};

const createEmptyRow = (): JournalEntry => ({
    key: generateRowKey(),
    mbno: '',
    name: '',
    code: '',
    accountName: '',
    debit: '',
    credit: '',
    rdSdSrNo: '',
    narration: ''
});

export const useJournalTransfer = (): JournalTransferHookReturn => {
    const [formData, setFormData] = useState<JournalTransferData>({
        voucherNo: 'AUTO',
        transferType: 'headToHead',
        narration: 'Journal Transfer Entry',
        chequeNo: ''
    });

    const [data, setData] = useState<JournalEntry[]>([
        createEmptyRow(),
        createEmptyRow()
    ]);

    const [isLoading, setIsLoading] = useState(false);
    const [headList, setHeadList] = useState<{ code: string; name: string }[]>([]);

    // Fetch head list on mount for GL code → account name lookup
    useEffect(() => {
        fetchHeadList();
    }, []);

    const fetchHeadList = async () => {
        try {
            const endpoint = API_ROUTES.reports.heads();
            const token = localStorage.getItem('accessToken');
            const response = await fetch(`${API_BASE_URL}${endpoint}`, {
                headers: token ? { Authorization: `Bearer ${token}` } : {}
            });
            if (response.ok) {
                const result = await response.json();
                const heads = Array.isArray(result) ? result : (result.data || []);
                setHeadList(Array.isArray(heads) ? heads : []);
            } else {
                setHeadList([]);
            }
        } catch (error) {
            console.error('Error fetching head list:', error);
            setHeadList([]);
        }
    };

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
        setData(prev => [...prev, createEmptyRow()]);
    }, []);

    const removeRow = useCallback((key: string) => {
        if (data.length <= 2) {
            message.warning('Minimum 2 rows required for a journal entry');
            return;
        }
        setData(prev => prev.filter(row => row.key !== key));
    }, [data.length]);

    const updateRow = useCallback((key: string, field: keyof JournalEntry, value: any) => {
        setData(prev => prev.map(row => {
            if (row.key !== key) return row;

            const updated = { ...row, [field]: value };

            // GL Code → Account Name auto-lookup
            if (field === 'code' && value) {
                const head = headList.find(h => h.code === value || h.code === value.toUpperCase());
                if (head) {
                    updated.accountName = head.name;
                } else {
                    updated.accountName = '';
                }
            }

            // Mutual exclusion: if debit is entered, clear credit and vice versa
            // This matches legacy app behavior - a row is either debit OR credit
            if (field === 'debit' && value && parseFloat(value) > 0) {
                updated.credit = '';
            } else if (field === 'credit' && value && parseFloat(value) > 0) {
                updated.debit = '';
            }

            return updated;
        }));
    }, [headList]);

    const handleSave = async () => {
        // Validation 1: Balance check
        if (Math.abs(totalDebit - totalCredit) > 0.01) {
            message.error(`Balanced entry required. Imbalance: ₹${Math.abs(totalDebit - totalCredit).toFixed(2)}`);
            return;
        }

        // Validation 2: Amount must be positive
        if (totalDebit <= 0) {
            message.error('Entry amount must be greater than zero');
            return;
        }

        // Validation 3: Each row with an amount must have a GL code
        const validRows = data.filter(r => (parseFloat(r.debit as string) || 0) > 0 || (parseFloat(r.credit as string) || 0) > 0);

        if (validRows.length < 2) {
            message.error('At least 2 rows with amounts are required for a journal entry');
            return;
        }

        const rowsWithoutCode = validRows.filter(r => !r.code || r.code.trim() === '');
        if (rowsWithoutCode.length > 0) {
            message.error('All rows with amounts must have a GL Code (Head Code)');
            return;
        }

        // Validation 4: For member-to-member, rows must have member numbers
        if (formData.transferType === 'memberToMember') {
            const rowsWithoutMember = validRows.filter(r => !r.mbno || r.mbno.trim() === '');
            if (rowsWithoutMember.length > 0) {
                message.error('All rows must have a Member No for Member-to-Member transfers');
                return;
            }
        }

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
            createEmptyRow(),
            createEmptyRow()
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
