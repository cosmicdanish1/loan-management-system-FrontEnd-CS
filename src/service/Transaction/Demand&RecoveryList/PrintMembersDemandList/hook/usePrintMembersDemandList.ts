// hook/usePrintMembersDemandList.ts

import { useState, useCallback } from 'react';
import {
    DemandPrintFormData,
    PrintMembersDemandListHookReturn
} from '../interface/PrintMembersDemandListInterfaces';

export const usePrintMembersDemandList = (): PrintMembersDemandListHookReturn => {
    const [formData, setFormData] = useState<DemandPrintFormData>({
        division: '',
        branch: '',
        month: 'APR',
        year: '2025',
        sortBy: 'Member No.',
        outputType: 'Screen',
        printBalance: false,
        printEmpNo: false,
        printPrevBalance: false
    });

    const updateField = useCallback((field: keyof DemandPrintFormData, value: any) => {
        setFormData(prev => ({
            ...prev,
            [field]: value
        }));
    }, []);

    const handlePrint = useCallback(() => {
        console.log('Printing Demand List:', formData);
        if (!formData.division) {
            alert('Please select a Division/RO');
            return;
        }
        alert('Printing process initiated...');
    }, [formData]);

    const handleExport = useCallback(() => {
        console.log('Exporting Demand List:', formData);
        alert('Exporting to details...');
    }, [formData]);

    const handleReset = useCallback(() => {
        setFormData({
            division: '',
            branch: '',
            month: 'APR',
            year: '2025',
            sortBy: 'Member No.',
            outputType: 'Screen',
            printBalance: false,
            printEmpNo: false,
            printPrevBalance: false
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
        handlePrint,
        handleExport,
        handleReset,
        handleExit
    };
};
