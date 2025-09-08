import { useState, useEffect } from 'react';
import { 
  Wing, 
  MemberBalance, 
  UpdateMemberBalanceState, 
  UseUpdateMemberBalanceHook 
} from '../interfaces';

const useUpdateMemberBalance = (): UseUpdateMemberBalanceHook => {
  const [state, setState] = useState<UpdateMemberBalanceState>({
    selectedWing: null,
    isWingDropdownOpen: false,
    currentMember: 1,
    memberBalance: {
      shares: {
        openingBalance: '',
        installAmount: ''
      },
      monthlyContribution: {
        openingBalance: '',
        installAmount: ''
      },
      compulsoryDeposit: {
        openingBalance: '',
        installAmount: '',
        suspenseBalance: ''
      }
    }
  });

  const wings: Wing[] = [
    { id: 'wing1', name: 'Wing A - Administrative' },
    { id: 'wing2', name: 'Wing B - Operations' },
    { id: 'wing3', name: 'Wing C - Finance' },
    { id: 'wing4', name: 'Wing D - Human Resources' },
    { id: 'wing5', name: 'Wing E - Technical' }
  ];

  const actions = {
    setSelectedWing: (wing: Wing | null) => {
      setState(prev => ({ 
        ...prev, 
        selectedWing: wing, 
        isWingDropdownOpen: false 
      }));
    },
    
    toggleWingDropdown: () => {
      setState(prev => ({ ...prev, isWingDropdownOpen: !prev.isWingDropdownOpen }));
    },
    
    closeWingDropdown: () => {
      setState(prev => ({ ...prev, isWingDropdownOpen: false }));
    },

    updateBalance: <K extends keyof MemberBalance>(
      category: K,
      field: keyof MemberBalance[K],
      value: string
    ) => {
      if (/^\d*\.?\d*$/.test(value)) {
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
      }
    },

    navigateMember: (direction: 'first' | 'prev' | 'next' | 'last') => {
      setState(prev => {
        let newMember = prev.currentMember;
        switch (direction) {
          case 'first':
            newMember = 1;
            break;
          case 'prev':
            newMember = Math.max(1, prev.currentMember - 1);
            break;
          case 'next':
            newMember = prev.currentMember + 1;
            break;
          case 'last':
            newMember = 100; // Assuming max 100 members
            break;
        }
        return { ...prev, currentMember: newMember };
      });
    },
    
    resetForm: () => {
      setState(prev => ({
        ...prev,
        memberBalance: {
          shares: { openingBalance: '', installAmount: '' },
          monthlyContribution: { openingBalance: '', installAmount: '' },
          compulsoryDeposit: { openingBalance: '', installAmount: '', suspenseBalance: '' }
        }
      }));
    }
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (!target.closest('.wing-dropdown-container')) {
        actions.closeWingDropdown();
      }
    };

    if (state.isWingDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [state.isWingDropdownOpen]);

  return {
    state,
    actions,
    wings
  };
};

export default useUpdateMemberBalance;
