// hook/useMemberBalanceTransfer.ts

import { useState, useCallback } from 'react';
import {
    Wing,
    MemberBalance,
    MemberBalanceTransferState,
    MemberBalanceTransferHookReturn,
    BalanceDetails
} from '../interface/MemberBalanceTransferInterfaces';

const initialBalance: BalanceDetails = {
    openingBalance: '',
    installAmount: '',
    suspenseBalance: ''
};

const initialMemberBalance: MemberBalance = {
    shares: { ...initialBalance },
    monthlyContribution: { ...initialBalance },
    compulsoryDeposit: { ...initialBalance }
};

const wings: Wing[] = [
    { id: '1', name: 'Main Wing' },
    { id: '2', name: 'East Wing' },
    { id: '3', name: 'West Wing' },
];

export const useMemberBalanceTransfer = (): MemberBalanceTransferHookReturn => {
    const [state, setState] = useState<MemberBalanceTransferState>({
        currentMember: 'M001',
        selectedWing: null,
        isWingDropdownOpen: false,
        memberBalance: initialMemberBalance
    });

    const toggleWingDropdown = useCallback(() => {
        setState(prev => ({ ...prev, isWingDropdownOpen: !prev.isWingDropdownOpen }));
    }, []);

    const setSelectedWing = useCallback((wing: Wing) => {
        setState(prev => ({
            ...prev,
            selectedWing: wing,
            isWingDropdownOpen: false
        }));
    }, []);

    const navigateMember = useCallback((direction: 'first' | 'prev' | 'next' | 'last') => {
        // Placeholder logic for member navigation
        console.log(`Navigating to ${direction} member`);
        // In a real app, you would fetch member details here
        const currentId = parseInt(state.currentMember.replace('M', ''));
        let newId = currentId;

        switch (direction) {
            case 'first': newId = 1; break;
            case 'prev': newId = Math.max(1, currentId - 1); break;
            case 'next': newId = currentId + 1; break;
            case 'last': newId = 100; break;
        }

        setState(prev => ({
            ...prev,
            currentMember: `M${newId.toString().padStart(3, '0')}`
        }));
    }, [state.currentMember]);

    const updateBalance = useCallback((
        category: keyof MemberBalance,
        field: keyof BalanceDetails,
        value: string
    ) => {
        setState(prev => ({
            ...prev,
            memberBalance: {
                ...prev.memberBalance,
                [category]: {
                    ...prev.memberBalance[category],
                    [field]: value
                }
            }
        }));
    }, []);

    const resetForm = useCallback(() => {
        setState(prev => ({
            ...prev,
            memberBalance: initialMemberBalance,
            selectedWing: null,
            currentMember: 'M001'
        }));
    }, []);

    const handleExit = useCallback(() => {
        if ((window as any).electron?.ipcRenderer) {
            (window as any).electron.ipcRenderer.send('close-window');
        }
    }, []);

    return {
        state,
        wings,
        toggleWingDropdown,
        setSelectedWing,
        navigateMember,
        updateBalance,
        resetForm,
        handleExit
    };
};
