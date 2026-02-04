import { useState, useCallback, useEffect } from 'react';
import { message } from 'antd';
import {
    Wing,
    MemberBalance,
    MemberBalanceTransferState,
    MemberBalanceTransferHookReturn,
    BalanceDetails
} from '../interface/MemberBalanceTransferInterfaces';
import { apiService } from '../../../../services/api';

const initialBalance: BalanceDetails = {
    openingBalance: '0',
    installAmount: '0',
    suspenseBalance: '0'
};

const initialMemberBalance: MemberBalance = {
    shares: { ...initialBalance },
    monthlyContribution: { ...initialBalance },
    compulsoryDeposit: { ...initialBalance }
};

export const useMemberBalanceTransfer = (): MemberBalanceTransferHookReturn => {
    const [state, setState] = useState<MemberBalanceTransferState>({
        currentMember: '1',
        selectedWing: null,
        isWingDropdownOpen: false,
        memberBalance: initialMemberBalance
    });

    const [wings, setWings] = useState<Wing[]>([]);
    const [isLoading, setIsLoading] = useState(false);

    // Fetch wings on mount
    useEffect(() => {
        const fetchWings = async () => {
            const response = await apiService.getOfficeList();
            if (response.success && Array.isArray(response.data)) {
                setWings(response.data.map((office: any) => ({
                    id: office.id.toString(),
                    name: office.name
                })));
            }
        };
        fetchWings();
    }, []);

    // Fetch balances when currentMember changes
    const fetchBalances = useCallback(async (memberNo: string) => {
        setIsLoading(true);
        try {
            const response = await apiService.getMemberFunds(parseInt(memberNo));
            if (response.success && response.data) {
                const data = response.data;
                const newBalance: MemberBalance = {
                    shares: {
                        openingBalance: (data.sharesOpeningBalance || 0).toString(),
                        installAmount: (data.sharesInstallment || 0).toString(),
                        suspenseBalance: '0'
                    },
                    monthlyContribution: {
                        openingBalance: (data.monthlyContributionOpeningBalance || 0).toString(),
                        installAmount: (data.monthlyContributionInstallment || 0).toString(),
                        suspenseBalance: '0'
                    },
                    compulsoryDeposit: {
                        openingBalance: (data.compulsoryDepositOpeningBalance || 0).toString(),
                        installAmount: (data.compulsoryDepositInstallment || 0).toString(),
                        suspenseBalance: (data.suspenseBalance || 0).toString()
                    }
                };
                setState(prev => ({ ...prev, memberBalance: newBalance }));
            }
        } catch (error) {
            console.error('Failed to fetch balances:', error);
            message.error('Failed to load member balances');
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchBalances(state.currentMember);
    }, [state.currentMember, fetchBalances]);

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
        const currentId = parseInt(state.currentMember);
        let newId = currentId;

        switch (direction) {
            case 'first': newId = 1; break;
            case 'prev': newId = Math.max(1, currentId - 1); break;
            case 'next': newId = currentId + 1; break;
            case 'last': newId = 1000; break; // This should ideally come from total count
        }

        setState(prev => ({
            ...prev,
            currentMember: newId.toString()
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
        fetchBalances(state.currentMember);
        message.info('Form reset to saved values');
    }, [state.currentMember, fetchBalances]);

    const handleSave = useCallback(async () => {
        const payload = {
            sharesOpeningBalance: parseFloat(state.memberBalance.shares.openingBalance),
            sharesInstallment: parseFloat(state.memberBalance.shares.installAmount),
            monthlyContributionOpeningBalance: parseFloat(state.memberBalance.monthlyContribution.openingBalance),
            monthlyContributionInstallment: parseFloat(state.memberBalance.monthlyContribution.installAmount),
            compulsoryDepositOpeningBalance: parseFloat(state.memberBalance.compulsoryDeposit.openingBalance),
            compulsoryDepositInstallment: parseFloat(state.memberBalance.compulsoryDeposit.installAmount),
            suspenseBalance: parseFloat(state.memberBalance.compulsoryDeposit.suspenseBalance)
        };

        try {
            const response = await apiService.updateMemberFunds(parseInt(state.currentMember), payload);
            if (response.success) {
                message.success('Member balances updated successfully');
            } else {
                message.error(response.message || 'Failed to update balances');
            }
        } catch (error) {
            message.error('An error occurred while saving');
        }
    }, [state.memberBalance, state.currentMember]);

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
        handleExit,
        handleSave,
        isLoading
    };
};
