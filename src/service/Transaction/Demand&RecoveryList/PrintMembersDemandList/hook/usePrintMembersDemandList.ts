// hook/usePrintMembersDemandList.ts

import { useState, useCallback } from 'react';
import { message } from 'antd';
import { apiService } from '../../../../../services/api';
import {
    DemandPrintFormData,
    PrintMembersDemandListHookReturn
} from '../interface/PrintMembersDemandListInterfaces';

export const usePrintMembersDemandList = (): PrintMembersDemandListHookReturn => {
    const [formData, setFormData] = useState<DemandPrintFormData>({
        division: '',
        branch: '',
        month: 'APR',
        year: new Date().getFullYear().toString(),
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

    const handlePrint = useCallback(async () => {
        if (!formData.division) {
            message.warning('Please select a Division/RO');
            return;
        }

        try {
            const response = await apiService.getMembersDemandList(formData);

            if (response.success && response.data && response.data.length > 0) {
                message.success(`Fetched ${response.data.length} records. Sending to printer service...`);
            } else {
                message.info('No records found for the selected criteria.');
            }
        } catch (error) {
            console.error(error);
            message.error('Failed to generate report.');
        }
    }, [formData]);

    const handleExport = useCallback(async () => {
        try {
            const response = await apiService.getMembersDemandList(formData);

            if (response.success && response.data && response.data.length > 0) {
                message.success(`Export ready! ${response.data.length} records processed for export.`);
            } else {
                message.info('No data to export.');
            }
        } catch (error) {
            console.error(error);
            message.error('Export failed.');
        }
    }, [formData]);

    const handleReset = useCallback(() => {
        setFormData({
            division: '',
            branch: '',
            month: 'APR',
            year: new Date().getFullYear().toString(),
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
