// hook/useChangeMemberOffice.ts

import { useState, useCallback } from 'react';
import {
    ChangeMemberOfficeFormData,
    ChangeMemberOfficeHookReturn
} from '../interface/ChangeMemberOfficeInterfaces';

export const useChangeMemberOffice = (): ChangeMemberOfficeHookReturn => {
    const [formData, setFormData] = useState<ChangeMemberOfficeFormData>({
        month: 'APR',
        year: '2025',
        memberNo: '',
        currentBranchNo: '',
        newBranchNo: '',
    });

    const [isProcessing, setIsProcessing] = useState(false);

    const updateField = useCallback((field: keyof ChangeMemberOfficeFormData, value: any) => {
        setFormData(prev => ({
            ...prev,
            [field]: value
        }));
    }, []);

    const handleTransfer = useCallback(() => {
        console.log('Initiating Member Transfer:', formData);
        if (!formData.memberNo || !formData.newBranchNo) {
            alert('Please fill in all mandatory fields.');
            return;
        }

        setIsProcessing(true);

        // Simulate API call
        setTimeout(() => {
            setIsProcessing(false);
            alert('Member transferred successfully!');
            handleCancel(); // Reset form
        }, 1500);
    }, [formData]);

    const handleCancel = useCallback(() => {
        setFormData({
            month: 'APR',
            year: '2025',
            memberNo: '',
            currentBranchNo: '',
            newBranchNo: '',
        });
    }, []);

    const handleExit = useCallback(() => {
        if ((window as any).electron?.ipcRenderer) {
            (window as any).electron.ipcRenderer.send('close-window');
        }
    }, []);

    return {
        formData,
        updateField,
        handleTransfer,
        handleCancel,
        handleExit,
        isProcessing,
    };
};
