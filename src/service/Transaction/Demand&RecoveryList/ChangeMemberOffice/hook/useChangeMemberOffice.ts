import { useState, useCallback, useEffect } from 'react';
import { apiService } from '../../../../../services/api';
import { message } from 'antd';
import {
    ChangeMemberOfficeFormData,
    ChangeMemberOfficeHookReturn
} from '../interface/ChangeMemberOfficeInterfaces';

export const useChangeMemberOffice = (): ChangeMemberOfficeHookReturn => {
    const [formData, setFormData] = useState<ChangeMemberOfficeFormData>({
        month: 'APR',
        year: '2025',
        memberNo: '',
        currentBranchNo: '',
        newBranchNo: '',
    });

    const [isProcessing, setIsProcessing] = useState(false);

    const updateField = useCallback((field: keyof ChangeMemberOfficeFormData, value: any) => {
        setFormData(prev => ({
            ...prev,
            [field]: value
        }));
    }, []);

    // Autofetch current branch when member ID changes
    useEffect(() => {
        if (formData.memberNo && formData.memberNo.length >= 1) {
            const timer = setTimeout(async () => {
                try {
                    const response = await apiService.getMemberAdminDetails(parseInt(formData.memberNo));
                    if (response.success && response.data) {
                        updateField('currentBranchNo', response.data.officeId || 'Not Assigned');
                    } else {
                        updateField('currentBranchNo', '');
                    }
                } catch (error) {
                    console.error('Error fetching member details:', error);
                    updateField('currentBranchNo', '');
                }
            }, 500);
            return () => clearTimeout(timer);
        }
    }, [formData.memberNo, updateField]);

    const handleTransfer = useCallback(async () => {
        if (!formData.memberNo || !formData.newBranchNo) {
            message.warning('Please fill in all mandatory fields.');
            return;
        }

        setIsProcessing(true);

        try {
            console.log('Initiating Member Transfer:', formData);
            const response = await apiService.transferMemberAdmin({
                memberNo: parseInt(formData.memberNo),
                newOfficeId: formData.newBranchNo
            });

            if (response.success) {
                message.success('Member transferred successfully!');
                handleCancel();
            } else {
                message.error(response.message || 'Transfer failed.');
            }
        } catch (error) {
            console.error('Transfer error:', error);
            message.error('An error occurred during transfer.');
        } finally {
            setIsProcessing(false);
        }
    }, [formData]);

    const handleCancel = useCallback(() => {
        setFormData({
            month: 'APR',
            year: '2025',
            memberNo: '',
            currentBranchNo: '',
            newBranchNo: '',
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
        handleTransfer,
        handleCancel,
        handleExit,
        isProcessing,
    };
};

