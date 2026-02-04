import { useState, useCallback } from 'react';
import { message } from 'antd';
import { SavingAccountData, SavingAccountHookReturn, SavingNominee } from '../interfaces/interface';
import { apiService } from '../../../../services/api';

export const useSavingAccountOpening = (): SavingAccountHookReturn => {
    const [data, setData] = useState<SavingAccountData>({
        memberNo: '',
        accountNo: '',
        prefix: 'Mr.',
        firstName: '',
        middleName: '',
        lastName: '',
        openingDate: new Date().toISOString().split('T')[0], // Default to Today
        openingBalance: '0.00',
        ledgerGroup: 'General',
        specialInstructions: '',
        nominees: []
    });

    const updateField = (field: keyof SavingAccountData, value: any) => {
        setData(prev => ({ ...prev, [field]: value }));
    };

    const addNominee = () => {
        const newNominee: SavingNominee = {
            id: Date.now(),
            name: '',
            address: '',
            age: '',
            relation: ''
        };
        // We only support 1 nominee in DB currently, but UI allows array. 
        // We'll keep UI array but maybe warn if > 1 or just take first?
        // UI likely allows adding multiple rows. We'll persist the first one.
        setData(prev => ({
            ...prev,
            nominees: [...prev.nominees, newNominee]
        }));
    };

    const updateNominee = (id: number, field: keyof SavingNominee, value: string) => {
        setData(prev => ({
            ...prev,
            nominees: prev.nominees.map(n => n.id === id ? { ...n, [field]: value } : n)
        }));
    };

    const save = async () => {
        if (!data.memberNo || !data.accountNo) {
            message.error("Member No and Account No are required");
            return;
        }

        try {
            // Map to DTO
            const primaryNominee = data.nominees.length > 0 ? data.nominees[0] : null;

            const payload = {
                memberNo: data.memberNo,
                accountNo: data.accountNo,
                openingDate: data.openingDate,
                openingBalance: parseFloat(data.openingBalance) || 0,
                ledgerGroup: data.ledgerGroup,
                specialInstructions: data.specialInstructions,
                // Nominee mapping (first one only)
                nomineeName: primaryNominee ? primaryNominee.name : undefined,
                nomineeAge: primaryNominee ? primaryNominee.age : undefined,
                nomineeAddress: primaryNominee ? primaryNominee.address : undefined,
                nomineeRelation: primaryNominee ? primaryNominee.relation : undefined
            };

            const response = await apiService.createSbAccount(payload);

            if (response.success) {
                message.success('Saving Account created successfully');
                reset();
            } else {
                message.error(response.message || 'Failed to create Saving Account');
            }

        } catch (error: any) {
            console.error('Saving Account Error:', error);
            message.error(error.message || 'Error occurred during save');
        }
    };

    const reset = () => {
        setData({
            memberNo: '',
            accountNo: '',
            prefix: 'Mr.',
            firstName: '',
            middleName: '',
            lastName: '',
            openingDate: new Date().toISOString().split('T')[0],
            openingBalance: '0.00',
            ledgerGroup: 'General',
            specialInstructions: '',
            nominees: []
        });
    };

    return {
        data,
        updateField,
        addNominee,
        updateNominee,
        save,
        reset
    };
};
