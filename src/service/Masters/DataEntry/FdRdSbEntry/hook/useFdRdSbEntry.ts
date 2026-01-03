// hook/useFdRdSbEntry.ts

import { useState, useCallback } from 'react';
import { FdRdSbEntryData, FdRdSbEntryHookReturn, EntryType } from '../interface/FdRdSbEntryInterfaces';

export const useFdRdSbEntry = (): FdRdSbEntryHookReturn => {
    const [formData, setFormData] = useState<FdRdSbEntryData>({
        entryType: 'FD',
        memberNo: '',
        accountNo: '',
        memberName: '',
        depositDate: '',
        amount: '',
        rate: '',
        period: '',
        maturityDate: '',
        maturityAmount: '',
        remarks: ''
    });

    const updateField = useCallback((field: keyof FdRdSbEntryData, value: any) => {
        setFormData(prev => ({
            ...prev,
            [field]: value
        }));
    }, []);

    const handleSave = useCallback(() => {
        console.log('Saving FD/RD/SB entry:', formData);
        alert("Entry Saved Successfully: " + formData.entryType + " - " + formData.accountNo);
    }, [formData]);

    const handleClear = useCallback(() => {
        setFormData({
            entryType: 'FD',
            memberNo: '',
            accountNo: '',
            memberName: '',
            depositDate: '',
            amount: '',
            rate: '',
            period: '',
            maturityDate: '',
            maturityAmount: '',
            remarks: ''
        });
    }, []);

    const handleExit = useCallback(() => {
        if (window.electron?.ipcRenderer) {
            window.electron.ipcRenderer.send('close-window');
        }
    }, []);

    return {
        formData,
        updateField,
        handleSave,
        handleClear,
        handleExit
    };
};
