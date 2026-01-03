// hook/useGenerate.ts

import { useState, useCallback } from 'react';
import {
    DemandGenerationData,
    GenerateHookReturn
} from '../interface/GenerateInterfaces';

export const useGenerate = (): GenerateHookReturn => {
    const [formData, setFormData] = useState<DemandGenerationData>({
        month: 'APR',
        year: '2025',
        divisionRO: '',
        from: '',
        to: ''
    });

    const updateField = useCallback((field: keyof DemandGenerationData, value: string) => {
        setFormData(prev => ({
            ...prev,
            [field]: value
        }));
    }, []);

    const resetForm = useCallback(() => {
        setFormData({
            month: 'APR',
            year: '2025',
            divisionRO: '',
            from: '',
            to: ''
        });
    }, []);

    const generateDemand = useCallback(() => {
        console.log('Generating demand with :', formData);
        alert('Demand Generation Process Initiated.');
    }, [formData]);

    const handleExit = useCallback(() => {
        if ((window as any).electron?.ipcRenderer) {
            (window as any).electron.ipcRenderer.send('close-window');
        }
    }, []);

    return {
        formData,
        updateField,
        resetForm,
        generateDemand,
        handleExit
    };
};
