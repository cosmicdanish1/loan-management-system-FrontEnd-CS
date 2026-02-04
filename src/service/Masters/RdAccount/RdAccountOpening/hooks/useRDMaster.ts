import { useState, useCallback } from 'react';
import { message } from 'antd';
import type { RDMasterData, RDMasterHookReturn, NomineeDetail } from '../interfaces/interface';
import { apiService } from '../../../../../services/api';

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

  const save = useCallback(async () => {
    if (!data.memberNo || !data.accountNo) {
      message.warning('Member No and Account No are required');
      return;
    }

    try {
      const primaryNominee = data.nominees.length > 0 ? data.nominees[0] : null;

      const payload = {
        accountNumber: parseFloat(data.accountNo), // Convert to number as per Entity
        memberNo: parseFloat(data.memberNo),
        prefix: data.prefix,
        firstName: data.firstName,
        middleName: data.middleName,
        lastName: data.lastName,
        depositDate: data.depositDate,
        amount: parseFloat(data.amount) || 0,
        rate: parseFloat(data.rate) || 0,
        depositPeriod: parseFloat(data.depositPeriod) || 0,
        maturityDate: data.maturityDate,
        maturityAmount: parseFloat(data.maturityAmount) || 0,
        // Nominee flattening
        nominee: primaryNominee ? primaryNominee.name : undefined,
        nomineeAge: primaryNominee ? primaryNominee.age : undefined,
        nomineeRelation: primaryNominee ? primaryNominee.relation : undefined,

        specialInstructions: data.specialInstructions
      };

      // Note: Check for existence or just create?
      // Assuming creation for "Opening".
      const response = await apiService.createRdAccount(payload);

      if (response.success) {
        message.success('RD Account opened successfully');
        reset();
      } else {
        message.error(response.message || 'Failed to open RD Account');
      }

    } catch (error: any) {
      console.error('RD Account Save Error:', error);
      message.error(error.message || 'Error occurred during save');
    }
  }, [data]);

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
