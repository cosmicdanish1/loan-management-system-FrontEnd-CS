// hook/useJournalTransfer.ts

import { useState, useCallback, useMemo, useEffect } from 'react';
import {
    JournalTransferData,
    JournalTransferHookReturn,
    JournalEntry
} from '../interface/JournalTransferInterfaces';
import { apiService } from '../../../../services/api';
import { API_ROUTES, API_BASE_URL, getApiBaseUrl } from '../../../../services/apiVersionConfig';

// BUG FIX: removed 'message' and 'Modal' from antd — both silently fail in Electron renderer windows.
// All notifications now use window.electronAPI?.showMessageBox (native OS dialog).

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

// BUG FIX: Modal.confirm is also broken in Electron — replaced with native question dialog.
// Returns true if the user clicked the first button (Confirm/Yes).
const showConfirm = async (title: string, detail: string): Promise<boolean> => {
    if ((window as any).electronAPI?.showMessageBox) {
        const result = await (window as any).electronAPI.showMessageBox({
            type: 'question',
            title: 'electron-react-ts',
            message: title,
            detail,
            buttons: ['Confirm', 'Cancel'],
            defaultId: 0,
            cancelId: 1,
        });
        return result?.response === 0;
    }
    return window.confirm(`${title}\n\n${detail}`);
};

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

    useEffect(() => {
        fetchHeadList();
    }, []);

    const fetchHeadList = async () => {
        try {
            const endpoint = API_ROUTES.reports.heads();
            const token = localStorage.getItem('accessToken');
            const response = await fetch(`${await getApiBaseUrl()}${endpoint}`, {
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
            // BUG FIX: was message.warning — silent in Electron
            showDialog('warning', 'electron-react-ts', 'Minimum Rows Required', 'A journal entry requires at least 2 rows (one debit, one credit).');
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

            // Mutual exclusion: a row is either debit OR credit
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
            await showDialog(
                'error',
                'electron-react-ts',
                'Entry Not Balanced',
                `Total Debit ≠ Total Credit.\nImbalance: ₹${Math.abs(totalDebit - totalCredit).toFixed(2)}\n\nPlease ensure debits equal credits before posting.`
            );
            return;
        }

        // Validation 2: Amount must be positive
        if (totalDebit <= 0) {
            await showDialog('warning', 'electron-react-ts', 'Invalid Amount', 'Entry amount must be greater than zero.');
            return;
        }

        // Validation 3: Each row with an amount must have a GL code
        const validRows = data.filter(r =>
            (parseFloat(r.debit as string) || 0) > 0 ||
            (parseFloat(r.credit as string) || 0) > 0
        );

        if (validRows.length < 2) {
            await showDialog('warning', 'electron-react-ts', 'Insufficient Rows', 'At least 2 rows with amounts are required for a journal entry.');
            return;
        }

        const rowsWithoutCode = validRows.filter(r => !r.code || r.code.trim() === '');
        if (rowsWithoutCode.length > 0) {
            await showDialog('warning', 'electron-react-ts', 'GL Code Missing', 'All rows with amounts must have a GL Code (Head Code). Please complete the missing entries.');
            return;
        }

        // Validation 4: For member-to-member, rows must have member numbers
        if (formData.transferType === 'memberToMember') {
            const rowsWithoutMember = validRows.filter(r => !r.mbno || r.mbno.trim() === '');
            if (rowsWithoutMember.length > 0) {
                await showDialog('warning', 'electron-react-ts', 'Member No Missing', 'All rows must have a Member No for Member-to-Member transfers.');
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

        // BUG FIX: Modal.confirm silently no-ops in Electron.
        // Replaced with native question dialog via showConfirm.
        const confirmed = await showConfirm(
            'Confirm Journal Posting',
            `You are about to post a journal entry for ₹${totalDebit.toLocaleString('en-IN')}.\n\nRows: ${validRows.length}  |  Narration: ${formData.narration || '—'}\n\nThis action will immediately post to the ledger.`
        );
        if (!confirmed) return;

        setIsLoading(true);
        try {
            const res = await apiService.postJournalTransaction(payload);
            if (res.success) {
                await showDialog(
                    'info',
                    'electron-react-ts',
                    'Journal Entry Posted Successfully!',
                    `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n` +
                    `VOUCHER NO    : ${res.data?.voucherNo || '—'}\n` +
                    `TOTAL DEBIT   : ₹${totalDebit.toLocaleString('en-IN')}\n` +
                    `TOTAL CREDIT  : ₹${totalCredit.toLocaleString('en-IN')}\n` +
                    `ROWS          : ${validRows.length}\n` +
                    `NARRATION     : ${formData.narration || '—'}\n` +
                    `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n` +
                    `✓ Ledger entries posted\n` +
                    `✓ Member balances updated (if applicable)`
                );
                handleReset();
            } else {
                await showDialog('error', 'electron-react-ts', 'Journal Posting Failed', res.message || 'An unexpected error occurred. Please try again.');
            }
        } catch (error: any) {
            await showDialog('error', 'electron-react-ts', 'Unable to Connect to Server', `Technical details: ${error.message}`);
        } finally {
            setIsLoading(false);
        }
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
