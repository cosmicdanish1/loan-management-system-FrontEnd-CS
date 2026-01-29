// hook/useLoanEntry.ts

import { useState, useCallback } from 'react';
import { LoanEntryData, LoanEntryHookReturn, Guarantor } from '../interface/LoanEntryInterfaces';
import { API_ROUTES, API_BASE_URL } from '../../../../../services/apiVersionConfig';
import { apiService } from '../../../../../services/api';

export const useLoanEntry = (): LoanEntryHookReturn & { searchMember: (memberNo: string) => Promise<void>; searchGuarantor: (id: string, memberNo: string) => Promise<void>; isSearching: boolean } => {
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

    const [isSearching, setIsSearching] = useState(false);

    const updateField = useCallback((field: keyof LoanEntryData, value: any) => {
        setFormData(prev => ({
            ...prev,
            [field]: value
        }));
    }, []);

    const searchMember = useCallback(async (memberNo: string) => {
        if (!memberNo) return;
        setIsSearching(true);
        try {
            const response = await apiService.getMemberDetails(memberNo); // Assuming getMemberDetails exists in apiService
            if (response && response.data) {
                const member = response.data;
                const fullName = member.fullname || `${member.f_name} ${member.m_name || ''} ${member.l_name}`;
                setFormData(prev => ({
                    ...prev,
                    memberName: fullName.replace(/\s+/g, ' ').trim()
                }));
            } else {
                // Determine if we should clear or alert. For now, just log.
                console.warn('Member not found');
                setFormData(prev => ({ ...prev, memberName: '' }));
            }
        } catch (error) {
            console.error('Error searching member:', error);
        } finally {
            setIsSearching(false);
        }
    }, []);

    const searchGuarantor = useCallback(async (id: string, memberNo: string) => {
        if (!memberNo) return;
        try {
            const response = await apiService.getMemberDetails(memberNo);
            if (response && response.data) {
                const member = response.data;
                const fullName = member.fullname || `${member.f_name} ${member.m_name || ''} ${member.l_name}`;
                setFormData(prev => ({
                    ...prev,
                    guarantors: prev.guarantors.map(g =>
                        g.id === id ? { ...g, name: fullName.replace(/\s+/g, ' ').trim() } : g
                    )
                }));
            }
        } catch (error) {
            console.error('Error searching guarantor:', error);
        }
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

    const handleSave = useCallback(async () => {
        if (!formData.memberNo || !formData.loanAmount || !formData.loanType) {
            alert('Please fill in all required fields (Member No, Amount, Type)');
            return;
        }

        try {
            console.log('🚀 Submitting loan application:', formData);
            const endpoint = API_ROUTES.loans.apply();
            const response = await fetch(`${API_BASE_URL}${endpoint}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    memberNo: formData.memberNo,
                    loanType: formData.loanType.split(' ')[0], // Extract 'Personal' from 'Personal Loan'
                    loanAmount: parseFloat(formData.loanAmount),
                    noOfInstallments: parseInt(formData.loanPeriod) || 60,
                    reason: formData.purpose,
                    surety1: formData.guarantors[0]?.memberNo || '0',
                    surety2: formData.guarantors[1]?.memberNo || '0',
                    formNumber: 'AUTO-' + Date.now().toString().slice(-6)
                })
            });

            if (response.ok) {
                const result = await response.json();
                alert(`✅ Loan Application Submitted! Case No: ${result.loanCaseNo}`);
                handleClear();
            } else {
                const errorData = await response.json();
                alert(`❌ Failed to submit application: ${errorData.message || 'Unknown error'}`);
            }
        } catch (error: any) {
            console.error('❌ Network error submitting loan:', error);
            alert(`❌ Error connecting to server: ${error.message}`);
        }
    }, [formData, handleClear]);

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
        handleExit,
        searchMember,
        searchGuarantor,
        isSearching
    };
};
