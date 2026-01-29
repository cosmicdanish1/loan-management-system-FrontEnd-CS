// hook/usePrintMembersDemandList.ts

import { useState, useCallback } from 'react';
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

    const handlePrint = useCallback(async () => {
        if (!formData.division) {
            alert('Please select a Division/RO');
            return;
        }

        try {
            console.log('Fetching Demand List for Print:', formData);
            const response = await apiService.getMembersDemandList(formData);

            if (response.success && response.data) {
                console.log('Demand List Data:', response.data);
                // In a real desktop app, we would send this data to a print window or generate a PDF
                alert(`Successfully fetched ${response.data.length} records. Sending to printer service...`);
            } else {
                alert('No records found for the selected criteria.');
            }
        } catch (error) {
            console.error(error);
            alert('Failed to generate report.');
        }
    }, [formData]);

    const handleExport = useCallback(async () => {
        try {
            console.log('Exporting Demand List:', formData);
            const response = await apiService.getMembersDemandList(formData);

            if (response.success && response.data && response.data.length > 0) {
                // Simulation of CSV download
                console.table(response.data);
                alert(`Export ready! ${response.data.length} records processed for export.`);
            } else {
                alert('No data to export.');
            }
        } catch (error) {
            console.error(error);
            alert('Export failed.');
        }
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
