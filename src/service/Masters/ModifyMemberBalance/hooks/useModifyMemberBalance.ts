import { useState, useCallback, useEffect } from 'react';
import { message } from 'antd';
import type { Member, MemberBalanceData, MemberBalanceHookReturn } from '../interfaces/interface';
import { apiService } from '../../../../services/api';

export const useModifyMemberBalance = (): MemberBalanceHookReturn => {
  const [wing, setWing] = useState<string>('');
  const [members, setMembers] = useState<Member[]>([]);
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

  // Fetch balances when a member is selected
  useEffect(() => {
    if (selectedMember && selectedMember.id) {
      apiService.getMemberBalance(selectedMember.id)
        .then(response => {
          if (response.success && response.data) {
            const data = response.data;
            setFormData(prev => ({
              ...prev,
              shareAmount: data.shares ? data.shares.toString() : '',
              rdAmount: data.rdAmount ? data.rdAmount.toString() : '',
              savingAmount: data.savingAmount ? data.savingAmount.toString() : '',
              suspense: data.frsBalance ? data.frsBalance.toString() : '',
              loan: {
                ...prev.loan,
                loan1: { ...prev.loan.loan1, current: data.loanBalance ? data.loanBalance.toString() : '' },
                loan2: { ...prev.loan.loan2, current: data.emergencyLoanBalance ? data.emergencyLoanBalance.toString() : '' }
              }
            }));
          }
        })
        .catch(err => {
          console.error("Failed to fetch balance", err);
          // Don't show error if 404, just mean no balance record yet
        });
    }
  }, [selectedMember]);

  // Load members (mock or search API - for now lets assume we can search via a separate component or just type ID)
  // In a real scenario, we might hook into searchMember API here or let the parent component handle member search.
  // For the purpose of "ModifyMemberBalance", simple ID entry or basic search is expected.
  // We'll keep the mock list empty and expect the UI to populate this or use a Search Component.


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

  const save = useCallback(async () => {
    if (!selectedMember) {
      message.warning('Please select a member first');
      return;
    }

    try {
      const payload = {
        shares: parseFloat(formData.shareAmount) || 0,
        rdAmount: parseFloat(formData.rdAmount) || 0,
        savingAmount: parseFloat(formData.savingAmount) || 0,
        frsBalance: parseFloat(formData.suspense) || 0,
        loanBalance: parseFloat(formData.loan.loan1.current) || 0,
        emergencyLoanBalance: parseFloat(formData.loan.loan2.current) || 0,
      };

      const response = await apiService.updateMemberBalance(selectedMember.id, payload);
      if (response.success) {
        message.success('Member balance updated successfully');
      } else {
        message.error(response.message || 'Failed to update balance');
      }
    } catch (error: any) {
      message.error(error.message || "An error occurred");
    }
  }, [formData, selectedMember]);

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
    setSelectedMember(null);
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
