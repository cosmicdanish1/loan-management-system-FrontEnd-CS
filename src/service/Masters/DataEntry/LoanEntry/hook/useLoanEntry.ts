// hook/useLoanEntry.ts

import { useState, useCallback } from 'react';
import { LoanEntryData, LoanEntryHookReturn, Guarantor } from '../interface/LoanEntryInterfaces';

export const useLoanEntry = (): LoanEntryHookReturn => {
    const [formData, setFormData] = useState<LoanEntryData>({
        memberNo: '',
        memberName: '',
        loanType: '',
        loanAmount: '',
        interestRate: '',
        loanPeriod: '',
        disbursementDate: '',
        installmentAmount: '',
        purpose: '',
        guarantors: [],
        remarks: ''
    });

    const updateField = useCallback((field: keyof LoanEntryData, value: any) => {
        setFormData(prev => ({
            ...prev,
            [field]: value
        }));
    }, []);

    const addGuarantor = useCallback(() => {
        const newGuarantor: Guarantor = {
            id: Date.now().toString(),
            name: '',
            memberNo: '',
            relation: ''
        };
        setFormData(prev => ({
            ...prev,
            guarantors: [...prev.guarantors, newGuarantor]
        }));
    }, []);

    const updateGuarantor = useCallback((id: string, field: keyof Guarantor, value: string) => {
        setFormData(prev => ({
            ...prev,
            guarantors: prev.guarantors.map(g =>
                g.id === id ? { ...g, [field]: value } : g
            )
        }));
    }, []);

    const removeGuarantor = useCallback((id: string) => {
        setFormData(prev => ({
            ...prev,
            guarantors: prev.guarantors.filter(g => g.id !== id)
        }));
    }, []);

    const handleSave = useCallback(() => {
        console.log('Saving loan entry:', formData);
        alert("Loan Entry Saved Successfully: " + formData.memberNo);
    }, [formData]);

    const handleClear = useCallback(() => {
        setFormData({
            memberNo: '',
            memberName: '',
            loanType: '',
            loanAmount: '',
            interestRate: '',
            loanPeriod: '',
            disbursementDate: '',
            installmentAmount: '',
            purpose: '',
            guarantors: [],
            remarks: ''
        });
    }, []);

    const handleExit = useCallback(() => {
        if (window.electron?.ipcRenderer) {
            window.electron.ipcRenderer.send('close-window');
        }
    }, []);

    return {
        formData,
        updateField,
        addGuarantor,
        updateGuarantor,
        removeGuarantor,
        handleSave,
        handleClear,
        handleExit
    };
};
