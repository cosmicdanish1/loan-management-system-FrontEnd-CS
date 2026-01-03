// hook/useModifyShortRecovery.ts

import { useState, useCallback, useEffect } from 'react';
import {
    ModifyShortRecoveryFormData,
    ShortRecoveryRecord,
    ModifyShortRecoveryHookReturn
} from '../interface/ModifyShortRecoveryInterfaces';

const MOCK_DATA: ShortRecoveryRecord[] = [
    { id: 'REC-001', memberNo: 'MB001', memberName: 'John Doe', recoveryType: 'Principal', expectedAmount: 5000, recoveredAmount: 4500, shortfallAmount: 500, status: 'Pending' },
    { id: 'REC-002', memberNo: 'MB004', memberName: 'Jane Smith', recoveryType: 'Interest', expectedAmount: 1200, recoveredAmount: 1000, shortfallAmount: 200, status: 'Pending' },
    { id: 'REC-003', memberNo: 'MB012', memberName: 'Robert Johnson', recoveryType: 'Installment', expectedAmount: 3000, recoveredAmount: 0, shortfallAmount: 3000, status: 'Pending' },
];

export const useModifyShortRecovery = (): ModifyShortRecoveryHookReturn => {
    const [formData, setFormData] = useState<ModifyShortRecoveryFormData>({
        wing: 'Wing A',
        month: 'APR',
        year: '2025',
        selectedMemberId: '',
        adjustmentReason: ''
    });

    const [shortRecoveryList, setShortRecoveryList] = useState<ShortRecoveryRecord[]>([]);
    const [selectedRecord, setSelectedRecord] = useState<ShortRecoveryRecord | null>(null);

    // Load mock data on mount
    useEffect(() => {
        setShortRecoveryList(MOCK_DATA);
    }, []);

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

    const handleSaveAdjustment = useCallback(() => {
        if (!selectedRecord) {
            alert('No record selected for adjustment.');
            return;
        }
        console.log('Saving Adjustment for:', selectedRecord, 'Reason:', formData.adjustmentReason);

        // Optimistic update
        setShortRecoveryList(prev => prev.map(item =>
            item.id === selectedRecord.id
                ? { ...item, status: 'Adjusted', shortfallAmount: 0, recoveredAmount: item.expectedAmount }
                : item
        ));

        alert('Recovery Adjusted Successfully!');
        setSelectedRecord(null);
    }, [selectedRecord, formData.adjustmentReason]);

    const handleRefresh = useCallback(() => {
        setShortRecoveryList(MOCK_DATA); // Reset
        setSelectedRecord(null);
    }, []);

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
