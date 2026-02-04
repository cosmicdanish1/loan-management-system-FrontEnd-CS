// interface/MemberBalanceTransferInterfaces.ts

export interface Wing {
    id: string;
    name: string;
}

export interface BalanceDetails {
    openingBalance: string;
    installAmount: string;
    suspenseBalance: string;
}

export interface MemberBalance {
    shares: BalanceDetails;
    monthlyContribution: BalanceDetails;
    compulsoryDeposit: BalanceDetails;
}

export interface MemberBalanceTransferState {
    currentMember: string;
    selectedWing: Wing | null;
    isWingDropdownOpen: boolean;
    memberBalance: MemberBalance;
}

export interface MemberBalanceTransferHookReturn {
    state: MemberBalanceTransferState;
    wings: Wing[];
    toggleWingDropdown: () => void;
    setSelectedWing: (wing: Wing) => void;
    navigateMember: (direction: 'first' | 'prev' | 'next' | 'last') => void;
    updateBalance: (category: keyof MemberBalance, field: keyof BalanceDetails, value: string) => void;
    resetForm: () => void;
    handleExit: () => void;
    handleSave: () => void;
    isLoading?: boolean;
}
