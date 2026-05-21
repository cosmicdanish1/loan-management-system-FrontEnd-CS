// hook/useUpdationLedgerPosting.ts

import { useState, useCallback, useEffect } from 'react';
import { message } from 'antd';
import { apiService } from '../../../../../services/api';
import {
    PostingFormData,
    LedgerRecord,
    UpdationLedgerPostingHookReturn
} from '../interface/UpdationLedgerPostingInterfaces';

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
        } catch (error) {
            console.error(error);
            message.error('Failed to fetch ledger summary');
        }
    }, [formData.month, formData.year, formData.branch]);

    // Fetch on mount or filter change
    useEffect(() => {
        fetchSummary();
    }, [fetchSummary]);

    const updateField = useCallback((field: keyof PostingFormData, value: any) => {
        setFormData(prev => ({
            ...prev,
            [field]: value
        }));
    }, []);

    const handleSearch = useCallback(() => {
        // Just reload summary for now, member range filtering logic if implemented in backend 
        // would require passing fromMember/toMember to getSummary
        fetchSummary();
        message.info('Refreshed summary');
    }, [fetchSummary]);

    const handlePosting = useCallback(async () => {
        if (!formData.head) {
            message.warning('Please select a Head before posting.');
            return;
        }

        const selectedRecs = records.filter(r => selectedRecordKeys.includes(r.id));
        if (selectedRecs.length === 0) {
            message.warning('Please select at least one record (row) to verify.');
            return;
        }

        const calculatedTotal = selectedRecs.reduce((sum, r) => sum + Number(r.balance), 0); // Assuming balance is shortfall/payable?
        // Logic interpretation needed: What ARE we posting? Receipt amount or Reco?
        // Assuming we are posting "Received" totals? Or just triggering the update.
        // Let's pass the total amount entered by user for verification.

        try {
            message.loading({ content: 'Posting Updates...', key: 'post' });

            const response = await apiService.postLedgerUpdate({
                month: formData.month,
                year: formData.year,
                head: formData.head,
                totalAmount: Number(formData.totalOfficeAmount) || 0,
                recordCount: selectedRecordKeys.length
            });

            if (response.success) {
                message.success({ content: response.message || 'Ledger Posting Successful', key: 'post' });
                fetchSummary(); // Refresh
                setSelectedRecordKeys([]);
            } else {
                message.error({ content: 'Posting Failed', key: 'post' });
            }
        } catch (error) {
            message.error({ content: 'Error during posting', key: 'post' });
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
