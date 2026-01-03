// hook/useJournalTransfer.ts

import { useState, useCallback } from 'react';
import {
    JournalTransferData,
    JournalTransferHookReturn,
    JournalEntry
} from '../interface/JournalTransferInterfaces';

export const useJournalTransfer = (): JournalTransferHookReturn => {
    const [formData, setFormData] = useState<JournalTransferData>({
        voucherNo: '',
        transferType: 'headToHead',
        narration: '',
        chequeNo: ''
    });

    const [totalDebit] = useState(0);
    const [totalCredit] = useState(0);
    const data: JournalEntry[] = [];

    const updateField = useCallback((field: keyof JournalTransferData, value: any) => {
        setFormData(prev => ({
            ...prev,
            [field]: value
        }));
    }, []);

    const handleSave = useCallback(() => {
        console.log('Save journal entry', formData);
        alert('Journal entry saved successfully!');
    }, [formData]);

    const handleReset = useCallback(() => {
        if (window.confirm('Are you sure you want to reset the form? All changes will be lost.')) {
            setFormData({
                voucherNo: '',
                transferType: 'headToHead',
                narration: '',
                chequeNo: ''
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
        totalDebit,
        totalCredit,
        data,
        updateField,
        handleSave,
        handleReset,
        handleExit,
    };
};
