// hook/useUpdationLedgerPosting.ts

import { useState, useCallback } from 'react';
import {
    PostingFormData,
    LedgerRecord,
    UpdationLedgerPostingHookReturn
} from '../interface/UpdationLedgerPostingInterfaces';

export const useUpdationLedgerPosting = (): UpdationLedgerPostingHookReturn => {
    const [formData, setFormData] = useState<PostingFormData>({
        month: 'APR',
        year: '2025',
        branch: '',
        fromMember: '',
        toMember: '',
        modeOfReceipt: 'CASH',
        totalOfficeAmount: '',
        head: '',
    });

    const [records, setRecords] = useState<LedgerRecord[]>([
        // Dummy data for visual development
        { id: '1', headName: 'Principal Amount', balance: 50000, demandSend: 5000, demandReceived: 5000, shortRecovery: 0 },
        { id: '2', headName: 'Interest', balance: 2000, demandSend: 200, demandReceived: 150, shortRecovery: 50 },
        { id: '3', headName: 'Insurance', balance: 1000, demandSend: 100, demandReceived: 100, shortRecovery: 0 },
    ]);

    const [selectedRecordKeys, setSelectedRecordKeys] = useState<React.Key[]>([]);

    const updateField = useCallback((field: keyof PostingFormData, value: any) => {
        setFormData(prev => ({
            ...prev,
            [field]: value
        }));
    }, []);

    const handleSearch = useCallback(() => {
        console.log('Searching for members...');
        // Implement API search logic here
        alert('Search functionality to be connected.');
    }, []);

    const handlePosting = useCallback(() => {
        console.log('Posting ledger updates:', { formData, selectedRecordKeys });
        if (!formData.head) {
            alert('Please select a Head before posting.');
            return;
        }
        alert('Ledger Posting Successful!');
    }, [formData, selectedRecordKeys]);

    const handleReset = useCallback(() => {
        setFormData({
            month: 'APR',
            year: '2025',
            branch: '',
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
