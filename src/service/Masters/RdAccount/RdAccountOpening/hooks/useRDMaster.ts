import { useState, useCallback } from 'react';
import { message } from 'antd';
import type { RDMasterData, RDMasterHookReturn, NomineeDetail } from '../interfaces/interface';
import { API_BASE_URL } from '../../../../../services/apiVersionConfig';

export const useRDMaster = (): RDMasterHookReturn => {
  const [data, setData] = useState<RDMasterData>({
    memberNo: '',
    accountNo: '',
    prefix: '',
    firstName: '',
    middleName: '',
    lastName: '',
    rdHeadName: '',
    depositDate: new Date().toISOString().split('T')[0],
    openingBalance: '',
    depositUnit: 'Months',
    depositPeriod: '',
    rate: '',
    amount: '',
    maturityDate: '',
    maturityAmount: '',
    nominees: [],
    recoveryThroughDemand: false,
    specialInstructions: ''
  });

  const updateMemberNo = useCallback((value: string) => {
    setData((prev: RDMasterData) => ({ ...prev, memberNo: value }));
  }, []);

  const updateAccountNo = useCallback((value: string) => {
    setData((prev: RDMasterData) => ({ ...prev, accountNo: value }));
  }, []);

  const updatePrefix = useCallback((value: string) => {
    setData((prev: RDMasterData) => ({ ...prev, prefix: value }));
  }, []);

  const updateFirstName = useCallback((value: string) => {
    setData((prev: RDMasterData) => ({ ...prev, firstName: value }));
  }, []);

  const updateMiddleName = useCallback((value: string) => {
    setData((prev: RDMasterData) => ({ ...prev, middleName: value }));
  }, []);

  const updateLastName = useCallback((value: string) => {
    setData((prev: RDMasterData) => ({ ...prev, lastName: value }));
  }, []);

  const updateRdHeadName = useCallback((value: string) => {
    setData((prev: RDMasterData) => ({ ...prev, rdHeadName: value }));
  }, []);

  const updateDepositDate = useCallback((value: string) => {
    setData((prev: RDMasterData) => ({ ...prev, depositDate: value }));
  }, []);

  const updateOpeningBalance = useCallback((value: string) => {
    setData((prev: RDMasterData) => ({ ...prev, openingBalance: value }));
  }, []);

  const updateDepositUnit = useCallback((value: string) => {
    setData((prev: RDMasterData) => ({ ...prev, depositUnit: value }));
  }, []);

  const updateDepositPeriod = useCallback((value: string) => {
    setData((prev: RDMasterData) => ({ ...prev, depositPeriod: value }));
  }, []);

  const updateRate = useCallback((value: string) => {
    setData((prev: RDMasterData) => ({ ...prev, rate: value }));
  }, []);

  const updateAmount = useCallback((value: string) => {
    setData((prev: RDMasterData) => ({ ...prev, amount: value }));
  }, []);

  const updateMaturityDate = useCallback((value: string) => {
    setData((prev: RDMasterData) => ({ ...prev, maturityDate: value }));
  }, []);

  const updateMaturityAmount = useCallback((value: string) => {
    setData((prev: RDMasterData) => ({ ...prev, maturityAmount: value }));
  }, []);

  const updateRecoveryThroughDemand = useCallback((value: boolean) => {
    setData((prev: RDMasterData) => ({ ...prev, recoveryThroughDemand: value }));
  }, []);

  const updateSpecialInstructions = useCallback((value: string) => {
    setData((prev: RDMasterData) => ({ ...prev, specialInstructions: value }));
  }, []);

  const addNominee = useCallback(() => {
    const newNominee: NomineeDetail = {
      id: Date.now().toString(),
      name: '',
      address: '',
      age: '',
      relation: ''
    };
    setData((prev: RDMasterData) => ({ ...prev, nominees: [...prev.nominees, newNominee] }));
  }, []);

  const removeNominee = useCallback((id: string) => {
    setData((prev: RDMasterData) => ({ ...prev, nominees: prev.nominees.filter((n: NomineeDetail) => n.id !== id) }));
  }, []);

  const updateNominee = useCallback((id: string, field: keyof Omit<NomineeDetail, 'id'>, value: string) => {
    setData((prev: RDMasterData) => ({
      ...prev,
      nominees: prev.nominees.map((nominee: NomineeDetail) =>
        nominee.id === id ? { ...nominee, [field]: value } : nominee
      )
    }));
  }, []);

  const save = async () => {
    if (!data.memberNo) {
      message.warning('Member No is required — please select a member first');
      return;
    }
    if (!data.accountNo) {
      message.warning('Account No is required — please enter an account number');
      return;
    }
    if (!data.depositDate) {
      message.warning('Deposit Date is required');
      return;
    }
    if (!data.amount) {
      message.warning('Installment Amount is required');
      return;
    }

    try {
      const primaryNominee = data.nominees.length > 0 ? data.nominees[0] : null;

      // Helper: convert any date string to YYYY-MM-DD for the backend
      const toISODate = (val: string): string | null => {
        if (!val) return null;
        // Already YYYY-MM-DD
        if (/^\d{4}-\d{2}-\d{2}$/.test(val)) return val;
        // DD-MMM-YYYY (e.g. 01-May-2026)
        const d = new Date(val);
        if (!isNaN(d.getTime())) {
          return d.toISOString().split('T')[0] || null;
        }
        return null;
      };

      const payload = {
        accountNumber: parseInt(data.accountNo, 10),
        memberNo: parseInt(data.memberNo, 10),
        prefix: data.prefix,
        firstName: data.firstName,
        middleName: data.middleName,
        lastName: data.lastName,
        depositDate: toISODate(data.depositDate),
        amount: parseFloat(data.amount) || 0,
        rate: parseFloat(data.rate) || 0,
        depositPeriod: parseFloat(data.depositPeriod) || 0,
        depositUnit: data.depositUnit === 'Years' ? 2 : 1,
        maturityDate: toISODate(data.maturityDate),
        maturityAmount: parseFloat(data.maturityAmount) || 0,
        nominee: primaryNominee ? primaryNominee.name : undefined,
        nomineeAge: primaryNominee ? primaryNominee.age : undefined,
        nomineeAddress: primaryNominee ? primaryNominee.address : undefined,
        nomineeRelation: primaryNominee ? primaryNominee.relation : undefined,
        specialInstructions: data.specialInstructions
      };

      // Use fetch directly to avoid any apiService token issues
      const token = localStorage.getItem('accessToken');
      const fetchResponse = await fetch(`${API_BASE_URL}/admin/rd-accounts`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(payload),
      });

      const result = await fetchResponse.json();

      if (fetchResponse.ok) {
        message.success('RD Account opened successfully');
        reset();
      } else {
        message.error(result.message || 'Failed to open RD Account');
      }

    } catch (error: any) {
      console.error('RD Account Save Error:', error);
      message.error(error.message || 'Error occurred during save');
    }
  };

  const reset = useCallback((): void => {
    setData({
      memberNo: '',
      accountNo: '',
      prefix: '',
      firstName: '',
      middleName: '',
      lastName: '',
      rdHeadName: '',
      depositDate: new Date().toISOString().split('T')[0],
      openingBalance: '',
      depositUnit: 'Months',
      depositPeriod: '',
      rate: '',
      amount: '',
      maturityDate: '',
      maturityAmount: '',
      nominees: [],
      recoveryThroughDemand: false,
      specialInstructions: ''
    } as RDMasterData);
  }, []);

  return {
    data,
    updateMemberNo,
    updateAccountNo,
    updatePrefix,
    updateFirstName,
    updateMiddleName,
    updateLastName,
    updateRdHeadName,
    updateDepositDate,
    updateOpeningBalance,
    updateDepositUnit,
    updateDepositPeriod,
    updateRate,
    updateAmount,
    updateMaturityDate,
    updateMaturityAmount,
    updateRecoveryThroughDemand,
    updateSpecialInstructions,
    addNominee,
    removeNominee,
    updateNominee,
    save,
    reset
  };
};
