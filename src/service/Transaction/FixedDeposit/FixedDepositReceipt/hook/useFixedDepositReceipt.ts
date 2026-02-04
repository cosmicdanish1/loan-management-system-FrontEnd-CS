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
                ...formData,
                depositDate: formData.depositDate ? formData.depositDate.toISOString() : null,
                maturityDate: formData.maturityDate ? formData.maturityDate.toISOString() : null,
                chequeDate: formData.chequeDate ? formData.chequeDate.toISOString() : null,
                // Add nominee details if available in state, currently hardcoded empty in hook
                nomineeName: '',
                nomineeAge: '',
                nomineeAddress: '',
                nomineeRelation: ''
            };

            const response = await apiService.createFixedDeposit(payload);
            if (response.success) {
                message.success('Fixed Deposit created successfully');
                handleReset();
            } else {
                message.error(response.message || 'Failed to create Fixed Deposit');
            }
        } catch (error) {
            console.error('Error saving FD:', error);
            message.error('An error occurred while saving');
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
