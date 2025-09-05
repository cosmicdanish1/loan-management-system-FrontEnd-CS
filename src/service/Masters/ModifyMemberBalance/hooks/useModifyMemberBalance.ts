import { useState, useCallback } from 'react';
import type { Member, MemberBalanceData, MemberBalanceHookReturn } from '../interfaces/interface';

export const useModifyMemberBalance = (): MemberBalanceHookReturn => {
  const [wing, setWing] = useState<string>('');
  const [members, setMembers] = useState<Member[]>([
    { id: '1', name: 'John Doe' },
    { id: '2', name: 'Jane Smith' },
    { id: '3', name: 'Robert Johnson' },
  ]);
  const [selectedMember, setSelectedMember] = useState<Member | null>(null);

  const [formData, setFormData] = useState<MemberBalanceData>({
    shareAmount: '',
    savingAmount: '',
    rdAmount: '',
    fdAmount: '',
    suspense: '',
    deposit: {
      opening: '',
      current: ''
    },
    loan: {
      loan1: {
        opening: '',
        current: ''
      },
      loan2: {
        opening: '',
        current: ''
      },
      loan3: {
        opening: '',
        current: ''
      }
    },
    misc: {
      misc1: '',
      misc2: ''
    }
  });

  // Individual field setters
  const setShareAmount = useCallback((value: string) => {
    setFormData(prev => ({ ...prev, shareAmount: value }));
  }, []);

  const setSavingAmount = useCallback((value: string) => {
    setFormData(prev => ({ ...prev, savingAmount: value }));
  }, []);

  const setRdAmount = useCallback((value: string) => {
    setFormData(prev => ({ ...prev, rdAmount: value }));
  }, []);

  const setFdAmount = useCallback((value: string) => {
    setFormData(prev => ({ ...prev, fdAmount: value }));
  }, []);

  const setSuspense = useCallback((value: string) => {
    setFormData(prev => ({ ...prev, suspense: value }));
  }, []);

  const handleChange = useCallback(
    <K extends keyof MemberBalanceData>(
      field: K,
      valueOrUpdater: MemberBalanceData[K] | ((prev: MemberBalanceData[K]) => MemberBalanceData[K])
    ) => {
      setFormData(prev => {
        const currentValue = prev[field];
        const newValue = typeof valueOrUpdater === 'function'
          ? (valueOrUpdater as (prev: MemberBalanceData[K]) => MemberBalanceData[K])(currentValue)
          : valueOrUpdater;

        return {
          ...prev,
          [field]: newValue
        };
      });
    },
    []
  );

  const save = useCallback(() => {
    // TODO: Implement save logic
    console.log('Saving data:', formData);
  }, [formData]);

  const reset = useCallback(() => {
    setFormData({
      shareAmount: '',
      savingAmount: '',
      rdAmount: '',
      fdAmount: '',
      suspense: '',
      deposit: {
        opening: '',
        current: ''
      },
      loan: {
        loan1: {
          opening: '',
          current: ''
        },
        loan2: {
          opening: '',
          current: ''
        },
        loan3: {
          opening: '',
          current: ''
        }
      },
      misc: {
        misc1: '',
        misc2: ''
      }
    });
  }, []);

  return {
    formData,
    setFormData,
    wing,
    setWing,
    members,
    selectedMember,
    setSelectedMember,
    setSuspense,
    setShareAmount,
    setSavingAmount,
    setRdAmount,
    setFdAmount,
    handleChange,
    save,
    reset
  };
};
