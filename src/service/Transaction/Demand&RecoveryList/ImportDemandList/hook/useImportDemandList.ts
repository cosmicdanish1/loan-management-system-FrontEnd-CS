// hook/useImportDemandList.ts

import { useState, useCallback } from 'react';
import {
    ImportConfig,
    DemandListItem,
    ImportDemandListHookReturn,
    ImportType
} from '../interface/ImportDemandListInterfaces';
import { apiService } from '../../../../../services/api';

// BUG FIX: removed 'message' and 'Modal' from antd — both silently fail in Electron renderer windows.
// All notifications now use window.electronAPI?.showMessageBox (native OS dialog).

const showDialog = async (
    type: 'info' | 'warning' | 'error',
    title: string,
    msg: string,
    detail: string,
) => {
    if ((window as any).electronAPI?.showMessageBox) {
        await (window as any).electronAPI.showMessageBox({
            type, title, message: msg, detail, buttons: ['OK'], defaultId: 0,
        });
    } else {
        alert(`[${type.toUpperCase()}] ${msg}\n\n${detail}`);
    }
};

// BUG FIX: Modal.confirm is also broken in Electron — replaced with native question dialog.
const showConfirm = async (title: string, detail: string): Promise<boolean> => {
    if ((window as any).electronAPI?.showMessageBox) {
        const result = await (window as any).electronAPI.showMessageBox({
            type: 'question',
            title: 'electron-react-ts',
            message: title,
            detail,
            buttons: ['Confirm', 'Cancel'],
            defaultId: 0,
            cancelId: 1,
        });
        return result?.response === 0;
    }
    return window.confirm(`${title}\n\n${detail}`);
};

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

        const interval = setInterval(() => {
            setUploadProgress(prev => (prev < 90 ? prev + 10 : prev));
        }, 100);

        try {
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
                    setCurrentStep(1);
                }, 300);
            } else {
                throw new Error(response.message || 'Verification failed');
            }
        } catch (error: any) {
            clearInterval(interval);
            setIsUploading(false);
            // BUG FIX: was message.error — silent in Electron
            await showDialog(
                'error',
                'electron-react-ts',
                'File Verification Failed',
                `Could not fetch preview data from the database.\n\nTechnical: ${error.message}`
            );
        }
    }, [updateConfig, importConfig.monthStr, importConfig.yearStr, importConfig.importType]);

    const handleProcess = useCallback(async () => {
        if (previewData.length === 0) {
            await showDialog('warning', 'electron-react-ts', 'No Data to Process', 'Preview data is empty. Please select a valid file first.');
            return;
        }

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
                setTimeout(async () => {
                    clearInterval(interval);
                    setIsUploading(false);
                    setCurrentStep(2);
                    await showDialog(
                        'info',
                        'electron-react-ts',
                        'Import Completed Successfully!',
                        `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n` +
                        `MONTH         : ${importConfig.monthStr}\n` +
                        `YEAR          : ${importConfig.yearStr}\n` +
                        `IMPORT TYPE   : ${importConfig.importType}\n` +
                        `RECORDS       : ${previewData.length}\n` +
                        `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n` +
                        `✓ Demand list imported and saved`
                    );
                }, 400);
            } else {
                throw new Error(response.message || 'Processing failed');
            }
        } catch (error: any) {
            clearInterval(interval);
            setIsUploading(false);
            // BUG FIX: was message.error — silent in Electron
            await showDialog(
                'error',
                'electron-react-ts',
                'Import Processing Failed',
                `The backend rejected the demand list.\n\nTechnical: ${error.message}`
            );
        }
    }, [importConfig.monthStr, importConfig.yearStr, importConfig.importType, previewData]);

    const handleReset = useCallback(async () => {
        // BUG FIX: Modal.confirm silently no-ops in Electron — replaced with native confirm dialog.
        const confirmed = await showConfirm(
            'Reset Progress?',
            'This will clear all current progress and uploaded data. Continue?'
        );
        if (!confirmed) return;

        setImportConfig(prev => ({
            ...prev,
            file: null,
            importType: 'LOAN_SHARES'
        }));
        setPreviewData([]);
        setIsUploading(false);
        setUploadProgress(0);
        setCurrentStep(0);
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
