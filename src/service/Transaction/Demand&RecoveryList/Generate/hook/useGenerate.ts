// hook/useGenerate.ts

import { useState, useCallback } from 'react';
import { message } from 'antd';
import { apiService } from '../../../../../services/api';
import {
    DemandGenerationData,
    GenerateHookReturn
} from '../interface/GenerateInterfaces';

export const useGenerate = (): GenerateHookReturn => {
    const [formData, setFormData] = useState<DemandGenerationData>({
        month: 'APR',
        year: new Date().getFullYear().toString(),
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
            year: new Date().getFullYear().toString(),
            divisionRO: '',
            from: '',
            to: ''
        });
    }, []);

    const generateDemand = useCallback(async () => {
        if (!formData.divisionRO) {
            message.warning('Please select an Administrative Unit');
            return;
        }

        try {
            message.loading({ content: 'Initiating Demand Generation...', key: 'gen' });

            const response = await apiService.generateDemand({
                month: formData.month,
                year: formData.year,
                divisionRO: formData.divisionRO,
                from: formData.from,
                to: formData.to
            });

            if (response.success) {
                message.success({ content: response.message || 'Demand Generation Successful', key: 'gen' });
            } else {
                message.error({ content: response.message || 'Demand Generation Failed', key: 'gen' });
            }
        } catch (error) {
            console.error(error);
            message.error({ content: 'Error during process execution', key: 'gen' });
        }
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
