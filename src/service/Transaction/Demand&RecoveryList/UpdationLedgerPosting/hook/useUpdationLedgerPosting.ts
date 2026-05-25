// hook/useUpdationLedgerPosting.ts

import { useState, useCallback, useEffect } from 'react';
import { apiService } from '../../../../../services/api';
import {
    PostingFormData,
    LedgerRecord,
    UpdationLedgerPostingHookReturn
} from '../interface/UpdationLedgerPostingInterfaces';

// BUG FIX: removed 'message' from antd — silently fails in Electron renderer windows.
// message.loading / message.success with key-based API also requires App context absent in Electron.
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

export const useUpdationLedgerPosting = (): UpdationLedgerPostingHookReturn => {
    const [formData, setFormData] = useState<PostingFormData>({
        month: 'APR',
        year: new Date().getFullYear().toString(),
        branch: 'BR-001',
        fromMember: '',
        toMember: '',
        modeOfReceipt: 'CASH',
        totalOfficeAmount: '',
        head: '',
    });

    const [records, setRecords] = useState<LedgerRecord[]>([]);
    const [selectedRecordKeys, setSelectedRecordKeys] = useState<React.Key[]>([]);

    const fetchSummary = useCallback(async () => {
        try {
            const response = await apiService.getLedgerPostingSummary(formData.month, formData.year, formData.branch);
            if (response.success && response.data) {
                setRecords(response.data);
            } else {
                setRecords([]);
            }
        } catch (error: any) {
            console.error(error);
            await showDialog('error', 'electron-react-ts', 'Failed to Fetch Summary', `Could not retrieve ledger posting summary.\n\nTechnical: ${error.message}`);
        }
    }, [formData.month, formData.year, formData.branch]);

    useEffect(() => {
        fetchSummary();
    }, [fetchSummary]);

    const updateField = useCallback((field: keyof PostingFormData, value: any) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    }, []);

    const handleSearch = useCallback(() => {
        fetchSummary();
    }, [fetchSummary]);

    const handlePosting = useCallback(async () => {
        if (!formData.head) {
            await showDialog('warning', 'electron-react-ts', 'Head Required', 'Please select a GL Head before posting.');
            return;
        }

        const selectedRecs = records.filter(r => selectedRecordKeys.includes(r.id));
        if (selectedRecs.length === 0) {
            await showDialog('warning', 'electron-react-ts', 'No Records Selected', 'Please select at least one record (row) to post.');
            return;
        }

        // BUG FIX: totalOfficeAmount was never validated — sending 0 to backend causes silent failure
        // (backend returns success: false for totalAmount <= 0 but the old code showed generic error with no detail).
        const totalAmt = Number(formData.totalOfficeAmount);
        if (!formData.totalOfficeAmount || isNaN(totalAmt) || totalAmt <= 0) {
            await showDialog('warning', 'electron-react-ts', 'Total Amount Required', 'Please enter a valid Total Office Amount (> 0) before posting to the General Ledger.');
            return;
        }

        try {
            const response = await apiService.postLedgerUpdate({
                month: formData.month,
                year: formData.year,
                head: formData.head,
                totalAmount: totalAmt,
                recordCount: selectedRecordKeys.length
            });

            if (response.success) {
                await showDialog(
                    'info',
                    'electron-react-ts',
                    'Ledger Posting Successful!',
                    `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n` +
                    `HEAD          : ${formData.head}\n` +
                    `MONTH / YEAR  : ${formData.month} ${formData.year}\n` +
                    `TOTAL AMOUNT  : ₹${totalAmt.toLocaleString('en-IN')}\n` +
                    `RECORDS       : ${selectedRecordKeys.length}\n` +
                    `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n` +
                    `✓ DR and CR entries posted to General Ledger`
                );
                fetchSummary();
                setSelectedRecordKeys([]);
            } else {
                await showDialog('error', 'electron-react-ts', 'Ledger Posting Failed', response.message || 'Posting was rejected by the server. Please check inputs and try again.');
            }
        } catch (error: any) {
            await showDialog('error', 'electron-react-ts', 'Unable to Connect to Server', `Technical details: ${error.message}`);
        }
    }, [formData, selectedRecordKeys, records, fetchSummary]);

    const handleReset = useCallback(() => {
        setFormData({
            month: 'APR',
            year: new Date().getFullYear().toString(),
            branch: 'BR-001',
            fromMember: '',
            toMember: '',
            modeOfReceipt: 'CASH',
            totalOfficeAmount: '',
            head: '',
        });
        setSelectedRecordKeys([]);
    }, []);

    const handleRowSelection = useCallback((keys: React.Key[]) => {
        setSelectedRecordKeys(keys);
    }, []);

    const handleExit = useCallback(() => {
        if ((window as any).electron?.ipcRenderer) {
            (window as any).electron.ipcRenderer.send('close-window');
        }
    }, []);

    return {
        formData,
        records,
        selectedRecordKeys,
        updateField,
        handleSearch,
        handlePosting,
        handleReset,
        handleRowSelection,
        handleExit
    };
};
