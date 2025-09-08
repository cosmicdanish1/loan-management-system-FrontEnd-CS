export interface Wing {
  id: string;
  name: string;
}

export interface BalanceEntry {
  openingBalance: string;
  installAmount: string;
  suspenseBalance?: string;
}

export interface MemberBalance {
  shares: BalanceEntry;
  monthlyContribution: BalanceEntry;
  compulsoryDeposit: BalanceEntry & { suspenseBalance: string };
}

export interface UpdateMemberBalanceState {
  selectedWing: Wing | null;
  isWingDropdownOpen: boolean;
  memberBalance: MemberBalance;
  currentMember: number;
}

export interface UseUpdateMemberBalanceHook {
  state: UpdateMemberBalanceState;
  actions: {
    setSelectedWing: (wing: Wing | null) => void;
    toggleWingDropdown: () => void;
    closeWingDropdown: () => void;
    updateBalance: <K extends keyof MemberBalance>(
    category: K,
    field: keyof MemberBalance[K],
    value: string
  ) => void;
    navigateMember: (direction: 'first' | 'prev' | 'next' | 'last') => void;
    resetForm: () => void;
  };
  wings: Wing[];
}
