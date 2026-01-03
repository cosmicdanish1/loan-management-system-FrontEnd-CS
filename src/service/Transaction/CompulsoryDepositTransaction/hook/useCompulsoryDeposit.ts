// hook/useCompulsoryDeposit.ts

import { useState, useCallback } from 'react';
import {
    DepositTransaction,
    CompulsoryDepositHookReturn
} from '../interface/CompulsoryDepositInterfaces';

export const useCompulsoryDeposit = (): CompulsoryDepositHookReturn => {
    const [formData, setFormData] = useState<DepositTransaction>({
        amount: '',
        incomeHead: '',
    });

    const updateField = useCallback((field: keyof DepositTransaction, value: string) => {
        setFormData(prev => ({
            ...prev,
            [field]: value
        }));
    }, []);

    const handleSave = useCallback(() => {
        console.log('Save compulsory deposit transaction', formData);
        alert('Transaction saved successfully!');
    }, [formData]);

    const handleReset = useCallback(() => {
        if (window.confirm('Are you sure you want to reset the form?')) {
            setFormData({
                amount: '',
                incomeHead: '',
            });
        }
    }, []);

    const handleExit = useCallback(() => {
        if ((window as any).electron?.ipcRenderer) {
            (window as any).electron.ipcRenderer.send('close-window');
        }
    }, []);

    return {
        formData,
        updateField,
        handleSave,
        handleReset,
        handleExit,
    };
};
