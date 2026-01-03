// hook/useFixedDepositReceipt.ts

import { useState, useCallback } from 'react';
import dayjs from 'dayjs';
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
        depositDate: dayjs('2015-04-01'),
        depositUnit: 'Months',
        maturityDate: dayjs('2015-04-01'),
        modeOfPayment: '',
        intAmount: '',
        paymentMode: 'cash',
        chequeDate: dayjs('2015-04-01'),
        chequeNo: '',
        bankName: '',
        customerBankName: ''
    });

    const [bankBalance] = useState(0);
    const nomineeData: NomineeEntry[] = [];

    const updateField = useCallback((field: keyof FixedDepositData, value: any) => {
        setFormData(prev => ({
            ...prev,
            [field]: value
        }));
    }, []);

    const handleSave = useCallback(() => {
        console.log('Save fixed deposit receipt', formData);
        alert('Fixed deposit receipt saved successfully!');
    }, [formData]);

    const handlePrint = useCallback(() => {
        console.log('Print fixed deposit receipt');
        window.print();
    }, []);

    const handleReset = useCallback(() => {
        if (window.confirm('Are you sure you want to reset the form? All changes will be lost.')) {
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
                depositDate: dayjs('2015-04-01'),
                depositUnit: 'Months',
                maturityDate: dayjs('2015-04-01'),
                modeOfPayment: '',
                intAmount: '',
                paymentMode: 'cash',
                chequeDate: dayjs('2015-04-01'),
                chequeNo: '',
                bankName: '',
                customerBankName: ''
            });
        }
    }, []);

    const handleExit = useCallback(() => {
        if (window.electron?.ipcRenderer) {
            window.electron.ipcRenderer.send('close-window');
        }
    }, []);

    return {
        formData,
        nomineeData,
        bankBalance,
        updateField,
        handleSave,
        handlePrint,
        handleReset,
        handleExit,
    };
};
