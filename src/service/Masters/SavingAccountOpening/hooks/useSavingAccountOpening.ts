// hooks/useSavingAccountOpening.ts

import { useState } from 'react';
import { SavingAccountData, SavingAccountHookReturn, SavingNominee } from '../interfaces/interface';

export const useSavingAccountOpening = (): SavingAccountHookReturn => {
    const [data, setData] = useState<SavingAccountData>({
        memberNo: '',
        accountNo: '',
        prefix: 'Mr.',
        firstName: '',
        middleName: '',
        lastName: '',
        openingDate: '2026-01-03',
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

    const save = () => {
        console.log('Saving SA Account:', data);
        alert('Saving Account details simulated saved internally.');
    };

    const reset = () => {
        setData({
            memberNo: '',
            accountNo: '',
            prefix: 'Mr.',
            firstName: '',
            middleName: '',
            lastName: '',
            openingDate: '2026-01-03',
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
