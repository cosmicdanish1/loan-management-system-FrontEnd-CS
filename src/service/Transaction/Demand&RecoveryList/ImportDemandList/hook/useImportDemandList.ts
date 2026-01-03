// hook/useImportDemandList.ts

import { useState, useCallback } from 'react';
import {
    ImportConfig,
    DemandListItem,
    ImportDemandListHookReturn
} from '../interface/ImportDemandListInterfaces';

export const useImportDemandList = (): ImportDemandListHookReturn => {
    const [importConfig, setImportConfig] = useState<ImportConfig>({
        monthStr: new Date().toLocaleString('default', { month: 'long' }),
        yearStr: new Date().getFullYear().toString(),
        file: null
    });

    const [previewData, setPreviewData] = useState<DemandListItem[]>([]);
    const [isUploading, setIsUploading] = useState(false);
    const [uploadProgress, setUploadProgress] = useState(0);
    const [currentStep, setCurrentStep] = useState(0);

    const updateConfig = useCallback((field: keyof ImportConfig, value: any) => {
        setImportConfig(prev => ({ ...prev, [field]: value }));
    }, []);

    const handleFileSelect = useCallback((file: File) => {
        updateConfig('file', file);
        setIsUploading(true);
        setUploadProgress(0);

        // Simulate file reading/uploading
        const interval = setInterval(() => {
            setUploadProgress(prev => {
                if (prev >= 100) {
                    clearInterval(interval);
                    setIsUploading(false);
                    setCurrentStep(1); // Move to preview
                    // Generate dummy preview data
                    const dummyData: DemandListItem[] = Array.from({ length: 15 }).map((_, i) => ({
                        key: i.toString(),
                        memberId: `MB-${1000 + i}`,
                        memberName: ['John Doe', 'Jane Smith', 'Alice Johnson', 'Robert Brown'][i % 4],
                        department: ['Sales', 'HR', 'Engineering', 'Finance'][i % 4],
                        demandAmount: parseFloat((Math.random() * 5000).toFixed(2)),
                        status: Math.random() > 0.9 ? 'Error' : 'Valid',
                        remarks: Math.random() > 0.9 ? 'Invalid ID' : ''
                    }));
                    setPreviewData(dummyData);
                    return 100;
                }
                return prev + 10;
            });
        }, 150);
    }, [updateConfig]);

    const handleProcess = useCallback(() => {
        setIsUploading(true); // Re-use for processing state
        setUploadProgress(0);

        const interval = setInterval(() => {
            setUploadProgress(prev => {
                if (prev >= 100) {
                    clearInterval(interval);
                    setIsUploading(false);
                    alert('Demand List Processed Successfully!');
                    setCurrentStep(2); // Complete
                    return 100;
                }
                return prev + 5;
            });
        }, 100);
    }, []);

    const handleReset = useCallback(() => {
        if (window.confirm('Reset all progress?')) {
            setImportConfig(prev => ({ ...prev, file: null }));
            setPreviewData([]);
            setIsUploading(false);
            setUploadProgress(0);
            setCurrentStep(0);
        }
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
