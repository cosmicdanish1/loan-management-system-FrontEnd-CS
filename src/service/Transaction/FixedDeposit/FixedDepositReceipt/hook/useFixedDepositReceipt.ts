import { useState, useCallback } from 'react';
import dayjs from 'dayjs';
import { message } from 'antd';
import apiService from '../../../../../services/api';
import {
    FixedDepositData,
    FixedDepositHookReturn,
    NomineeEntry
} from '../interface/FixedDepositReceiptInterfaces';

export const useFixedDepositReceipt = (): FixedDepositHookReturn => {
    const [formData, setFormData] = useState<FixedDepositData>({
        memberNo: '',
        referenceMemberNo: '',
        prefix: '',
        firstName: '',
        middleName: '',
        lastName: '',
        fdHeadName: '',
        isModify: false,
        isAdjustment: false,
        isRenewal: false,
        certificateNo: '',
        rate: '',
        depositPeriod: '',
        intCalculationMethod: '',
        depositAmount: '',
        maturityAmount: '',
        depositDate: dayjs(),
        depositUnit: 'Months',
        maturityDate: dayjs().add(12, 'month'),
        modeOfPayment: '',
        intAmount: '',
        paymentMode: 'cash',
        chequeDate: dayjs(),
        chequeNo: '',
        bankName: '',
        customerBankName: ''
    });

    const [bankBalance] = useState(0);
    const [isLoading, setIsLoading] = useState(false);
    const [showLookupModal, setShowLookupModal] = useState(false);
    const nomineeData: NomineeEntry[] = [];

    const updateField = useCallback((field: keyof FixedDepositData, value: any) => {
        setFormData(prev => ({
            ...prev,
            [field]: value
        }));
    }, []);

    const handleSave = useCallback(async () => {
        if (!formData.memberNo || !formData.depositAmount) {
            message.warning('Please fill in all mandatory fields');
            return;
        }

        setIsLoading(true);
        try {
            const payload = {
                memberNo: parseInt(formData.memberNo),
                prefix: formData.prefix,
                firstName: formData.firstName,
                middleName: formData.middleName,
                lastName: formData.lastName,
                certificateNo: formData.certificateNo,
                rate: parseFloat(formData.rate) || 0,
                depositPeriod: parseFloat(formData.depositPeriod) || 12,
                depositUnit: formData.depositUnit === 'Years' ? 2 : 1,
                depositAmount: parseFloat(formData.depositAmount) || 0,
                maturityAmount: parseFloat(formData.maturityAmount) || 0,
                depositDate: formData.depositDate ? dayjs(formData.depositDate).format('YYYY-MM-DD') : dayjs().format('YYYY-MM-DD'),
                maturityDate: formData.maturityDate ? dayjs(formData.maturityDate).format('YYYY-MM-DD') : dayjs().add(12, 'month').format('YYYY-MM-DD'),
                modeOfPayment: parseInt(formData.modeOfPayment) || 1,
                intAmount: parseFloat(formData.intAmount) || 0,
                paymentMode: formData.paymentMode,
                chequeNo: formData.chequeNo,
                bankName: formData.bankName,
                headCode: formData.fdHeadName || 'A003',
            };

            const response = await apiService.createFixedDeposit(payload);
            if (response.success) {
                const result = response.data;
                message.success(result?.message || `FD account ${result?.accountNumber} created`);
                
                // Return lastSaved data for success banner
                return {
                    certificateNo: formData.certificateNo || result?.accountNumber || 'N/A',
                    memberNo: formData.memberNo,
                    amount: parseFloat(formData.depositAmount) || 0
                };
            } else {
                message.error(response.error || 'Failed to create Fixed Deposit');
                return null;
            }
        } catch (error) {
            console.error('Error saving FD:', error);
            message.error('An error occurred while saving');
            return null;
        } finally {
            setIsLoading(false);
        }
    }, [formData]);

    const handlePrint = useCallback(() => {
        window.print();
    }, []);

    const handleReset = useCallback(() => {
        setFormData({
            memberNo: '',
            referenceMemberNo: '',
            prefix: '',
            firstName: '',
            middleName: '',
            lastName: '',
            fdHeadName: '',
            isModify: false,
            isAdjustment: false,
            isRenewal: false,
            certificateNo: '',
            rate: '',
            depositPeriod: '',
            intCalculationMethod: '',
            depositAmount: '',
            maturityAmount: '',
            depositDate: dayjs(),
            depositUnit: 'Months',
            maturityDate: dayjs().add(12, 'month'),
            modeOfPayment: '',
            intAmount: '',
            paymentMode: 'cash',
            chequeDate: dayjs(),
            chequeNo: '',
            bankName: '',
            customerBankName: ''
        });
    }, []);

    const handleExit = useCallback(() => {
        if (window.electron?.ipcRenderer) {
            window.electron.ipcRenderer.send('close-window');
        } else {
            console.log('Close window requested');
        }
    }, []);

    return {
        formData,
        nomineeData,
        bankBalance,
        isLoading,
        showLookupModal,
        setShowLookupModal,
        updateField,
        handleSave,
        handlePrint,
        handleReset,
        handleExit,
    };
};
