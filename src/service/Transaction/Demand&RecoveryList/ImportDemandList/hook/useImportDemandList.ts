// hook/useImportDemandList.ts

import { useState, useCallback } from 'react';
import { message, Modal } from 'antd';
import {
    ImportConfig,
    DemandListItem,
    ImportDemandListHookReturn,
    ImportType
} from '../interface/ImportDemandListInterfaces';
import { apiService } from '../../../../../services/api';

export const useImportDemandList = (): ImportDemandListHookReturn => {
    const [importConfig, setImportConfig] = useState<ImportConfig>({
        monthStr: new Date().toLocaleString('default', { month: 'long' }),
        yearStr: new Date().getFullYear().toString(),
        file: null,
        importType: 'LOAN_SHARES'
    });

    const [previewData, setPreviewData] = useState<DemandListItem[]>([]);
    const [isUploading, setIsUploading] = useState(false);
    const [uploadProgress, setUploadProgress] = useState(0);
    const [currentStep, setCurrentStep] = useState(0);

    const updateConfig = useCallback((field: keyof ImportConfig, value: any) => {
        setImportConfig(prev => ({ ...prev, [field]: value }));
    }, []);

    const handleFileSelect = useCallback(async (file: File) => {
        updateConfig('file', file);
        setIsUploading(true);
        setUploadProgress(0);

        // Simulated progress for UI feel
        const interval = setInterval(() => {
            setUploadProgress(prev => (prev < 90 ? prev + 10 : prev));
        }, 100);

        try {
            // Real API call for preview - passing importType as well
            const response = await apiService.previewDemandImport(
                importConfig.monthStr,
                importConfig.yearStr,
                importConfig.importType
            );

            if (response.success && Array.isArray(response.data)) {
                setPreviewData(response.data);
                setUploadProgress(100);
                setTimeout(() => {
                    clearInterval(interval);
                    setIsUploading(false);
                    setCurrentStep(1); // Move to preview
                }, 300);
            } else {
                throw new Error(response.message || 'Verification failed');
            }
        } catch (error) {
            clearInterval(interval);
            setIsUploading(false);
            message.error('File verification failed. Could not fetch data from database or invalid file format.');
        }
    }, [updateConfig, importConfig.monthStr, importConfig.yearStr, importConfig.importType]);

    const handleProcess = useCallback(async () => {
        setIsUploading(true);
        setUploadProgress(0);

        const interval = setInterval(() => {
            setUploadProgress(prev => (prev < 95 ? prev + 5 : prev));
        }, 100);

        try {
            const response = await apiService.processDemandImport(
                importConfig.monthStr,
                importConfig.yearStr,
                previewData,
                importConfig.importType
            );

            if (response.success) {
                setUploadProgress(100);
                setTimeout(() => {
                    clearInterval(interval);
                    setIsUploading(false);
                    setCurrentStep(2); // Complete
                }, 400);
            } else {
                throw new Error(response.message || 'Processing failed');
            }
        } catch (error) {
            clearInterval(interval);
            setIsUploading(false);
            message.error('Processing failed. Backend rejected the demand list.');
        }
    }, [importConfig.monthStr, importConfig.yearStr, previewData, importConfig.importType]);

    const handleReset = useCallback(() => {
        Modal.confirm({
            title: 'Reset Progress?',
            content: 'This will clear all current progress and uploaded data.',
            onOk: () => {
                setImportConfig(prev => ({
                    ...prev,
                    file: null,
                    importType: 'LOAN_SHARES'
                }));
                setPreviewData([]);
                setIsUploading(false);
                setUploadProgress(0);
                setCurrentStep(0);
            }
        });
    }, []);

    const handleExit = useCallback(() => {
        if ((window as any).electron?.ipcRenderer) {
            (window as any).electron.ipcRenderer.send('close-window');
        }
    }, []);

    return {
        importConfig,
        previewData,
        isUploading,
        uploadProgress,
        currentStep,
        updateConfig,
        handleFileSelect,
        handleProcess,
        handleReset,
        handleExit,
    };
};
