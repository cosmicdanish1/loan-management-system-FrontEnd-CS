import { useState } from 'react';
import { message } from 'antd';
import { apiService } from '../../../../../services/api';
import { API_BASE_URL, getApiBaseUrl } from '../../../../../services/apiVersionConfig';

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
        depositDate: '',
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
            const response = await apiService.getRdAccount(Number(accountNo));
            if (response.success && response.data) {
                const data = response.data as any;
                // Handle double-wrapped response
                const d = data.data || data;

                // Convert depunit integer to string label
                const unitLabel = d.depositUnit === 2 || d.depunit === 2 ? 'Years' : 'Months';

                // Extract date safely (handle ISO timestamp or plain date)
                const extractDate = (val: any): string => {
                    if (!val) return '';
                    if (typeof val === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(val)) return val;
                    if (typeof val === 'string' && val.includes('T')) return val.split('T')[0] || '';
                    return '';
                };

                setFormData({
                    memberNo: (d.memberNo || d.mbno)?.toString() || '',
                    accountNo: (d.accountNumber || d.account_number)?.toString() || accountNo,
                    depositDate: extractDate(d.depositDate || d.depdate),
                    depositPeriod: (d.depositPeriod || d.depperiod)?.toString() || '',
                    depositUnit: unitLabel,
                    rate: (d.rate)?.toString() || '',
                    amount: (d.amount || d.fdamount)?.toString() || '',
                    maturityAmount: (d.maturityAmount || d.matamount)?.toString() || '',
                    specialInstructions: (d.specialInstructions || d.remarks) || ''
                });
                message.success('Account Details Fetched');
            } else {
                message.warning('Account not found');
            }
        } catch (error) {
            console.error(error);
            message.error('Error fetching account');
        }
    };

    const save = async () => {
        if (!formData.accountNo) {
            message.error("Account Number is required");
            return;
        }

        try {
            const payload = {
                // BUG FIX: parseFloat('610033068') = 610033068 is ok but misleading for integers;
                // more critically parseFloat('') = NaN and NaN||undefined = undefined (silently drops memberNo).
                // parseInt is correct for member/account numbers.
                memberNo: parseInt(formData.memberNo, 10) || undefined,
                accountNumber: parseInt(formData.accountNo, 10),
                depositDate: formData.depositDate || null,
                depositPeriod: parseFloat(formData.depositPeriod) || 0,
                depositUnit: formData.depositUnit === 'Years' ? 2 : 1,
                rate: parseFloat(formData.rate) || 0,
                amount: parseFloat(formData.amount) || 0,
                maturityAmount: parseFloat(formData.maturityAmount) || 0,
                specialInstructions: formData.specialInstructions
            };

            const token = localStorage.getItem('accessToken');
            const response = await fetch(`${await getApiBaseUrl()}/admin/rd-accounts/${formData.accountNo}`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    ...(token ? { Authorization: `Bearer ${token}` } : {}),
                },
                body: JSON.stringify(payload),
            });

            const result = await response.json();
            if (response.ok) {
                message.success('RD Account updated successfully');
                handleClear();
            } else {
                message.error(result.message || 'Failed to update account');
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
