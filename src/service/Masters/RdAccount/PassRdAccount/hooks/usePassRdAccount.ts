import { useState, useCallback } from 'react';
import { message } from 'antd';
import { apiService } from '../../../../../services/api';
import dayjs from 'dayjs';

export interface PassRdAccountData {
    memberNo: string;
    accountNo: string;
    depositDate: string;
    depositPeriod: string;
    depositUnit: string;
    rate: string;
    amount: string;
    maturityAmount: string;
    specialInstructions: string;
}

export const usePassRdAccount = () => {
    const [formData, setFormData] = useState<PassRdAccountData>({
        memberNo: '',
        accountNo: '',
        depositDate: '2002-04-22',
        depositPeriod: '',
        depositUnit: 'Months',
        rate: '',
        amount: '',
        maturityAmount: '',
        specialInstructions: ''
    });

    const updateField = (field: keyof PassRdAccountData, value: string) => {
        setFormData(prev => ({
            ...prev,
            [field]: value
        }));
    };

    const fetchAccount = async (accountNo: string) => {
        if (!accountNo) return;

        try {
            // Note: Currently apiService.getRdAccount takes 'number' as ID.
            // If accountNo from UI is numeric string, we parse it.
            const response = await apiService.getRdAccount(Number(accountNo));
            if (response.success && response.data) {
                const data = response.data;
                setFormData({
                    memberNo: data.memberNo?.toString() || '',
                    accountNo: data.accountNumber?.toString() || accountNo,
                    depositDate: data.depositDate ? dayjs(data.depositDate).format('YYYY-MM-DD') : '',
                    depositPeriod: data.depositPeriod?.toString() || '',
                    depositUnit: data.depositUnit || 'Months',
                    rate: data.rate?.toString() || '',
                    amount: data.amount?.toString() || '',
                    maturityAmount: data.maturityAmount?.toString() || '',
                    specialInstructions: data.specialInstructions || ''
                });
                message.success('Account Details Fetched');
            } else {
                // Silent fail or message?
            }
        } catch (error) {
            console.error(error);
        }
    };

    const save = async () => {
        if (!formData.accountNo) {
            message.error("Account Number is required");
            return;
        }

        try {
            const payload = {
                memberNo: parseFloat(formData.memberNo),
                accountNumber: parseFloat(formData.accountNo),
                depositDate: formData.depositDate,
                depositPeriod: parseFloat(formData.depositPeriod),
                depositUnit: formData.depositUnit,
                rate: parseFloat(formData.rate),
                amount: parseFloat(formData.amount),
                maturityAmount: parseFloat(formData.maturityAmount),
                specialInstructions: formData.specialInstructions
            };

            const response = await apiService.updateRdAccount(Number(formData.accountNo), payload);
            if (response.success) {
                message.success('RD Account Passed (Updated) Successfully');
                handleClear();
            } else {
                message.error('Failed to update account');
            }
        } catch (error) {
            message.error('Error during save');
        }
    };

    const handleClear = () => {
        setFormData({
            memberNo: '',
            accountNo: '',
            depositDate: '',
            depositPeriod: '',
            depositUnit: 'Months',
            rate: '',
            amount: '',
            maturityAmount: '',
            specialInstructions: ''
        });
    };

    return {
        formData,
        updateField,
        fetchAccount,
        save,
        handleClear
    };
};
