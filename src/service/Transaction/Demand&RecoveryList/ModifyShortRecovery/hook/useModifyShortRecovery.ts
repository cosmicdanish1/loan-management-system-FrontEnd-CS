// hook/useModifyShortRecovery.ts

import { useState, useCallback, useEffect } from 'react';
import { message } from 'antd';
import { apiService } from '../../../../../services/api';
import {
    ModifyShortRecoveryFormData,
    ShortRecoveryRecord,
    ModifyShortRecoveryHookReturn
} from '../interface/ModifyShortRecoveryInterfaces';

export const useModifyShortRecovery = (): ModifyShortRecoveryHookReturn => {
    const [formData, setFormData] = useState<ModifyShortRecoveryFormData>({
        wing: 'Wing A',
        month: 'APR',
        year: new Date().getFullYear().toString(),
        selectedMemberId: '',
        adjustmentReason: ''
    });

    const [shortRecoveryList, setShortRecoveryList] = useState<ShortRecoveryRecord[]>([]);
    const [selectedRecord, setSelectedRecord] = useState<ShortRecoveryRecord | null>(null);

    const fetchRecoveries = useCallback(async () => {
        try {
            const response = await apiService.getShortRecoveries({
                month: formData.month,
                year: formData.year,
                wing: formData.wing
            });
            if (response.success && response.data) {
                setShortRecoveryList(response.data);
            } else {
                setShortRecoveryList([]);
            }
        } catch (error) {
            console.error(error);
            message.error('Failed to fetch recoveries');
        }
    }, [formData.month, formData.year, formData.wing]);

    // Load data on mount or filter change
    useEffect(() => {
        fetchRecoveries();
    }, [fetchRecoveries]);

    const updateField = useCallback((field: keyof ModifyShortRecoveryFormData, value: any) => {
        setFormData(prev => ({
            ...prev,
            [field]: value
        }));
    }, []);

    const handleSelectRecord = useCallback((record: ShortRecoveryRecord) => {
        setSelectedRecord(record);
        setFormData(prev => ({ ...prev, selectedMemberId: record.memberNo }));
    }, []);

    const handleSaveAdjustment = useCallback(async () => {
        if (!selectedRecord) {
            message.warning('No record selected for adjustment.');
            return;
        }

        try {
            const response = await apiService.adjustShortRecovery({
                demandId: parseInt(selectedRecord.id),
                reason: formData.adjustmentReason,
                amount: selectedRecord.shortfallAmount
            });

            if (response.success) {
                message.success('Recovery Adjusted Successfully!');
                // Optimistic update or refresh
                setShortRecoveryList(prev => prev.filter(item => item.id !== selectedRecord.id));
                setSelectedRecord(null);
                setFormData(prev => ({ ...prev, adjustmentReason: '' }));
            } else {
                message.error('Failed to adjust recovery');
            }
        } catch (error) {
            message.error('Error during adjustment');
        }
    }, [selectedRecord, formData.adjustmentReason]);

    const handleRefresh = useCallback(() => {
        fetchRecoveries();
        setSelectedRecord(null);
    }, [fetchRecoveries]);

    const handleExit = useCallback(() => {
        if ((window as any).electron?.ipcRenderer) {
            (window as any).electron.ipcRenderer.send('close-window');
        }
    }, []);

    return {
        formData,
        updateField,
        shortRecoveryList,
        selectedRecord,
        handleSelectRecord,
        handleSaveAdjustment,
        handleRefresh,
        handleExit
    };
};
