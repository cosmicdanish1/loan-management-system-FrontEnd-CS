import { useState, useCallback } from 'react';
import type { RDMasterData, RDMasterHookReturn, NomineeDetail } from '../interfaces/interface';

export const useRDMaster = (): RDMasterHookReturn => {
  const [data, setData] = useState<RDMasterData>({
    memberNo: '',
    accountNo: '',
    prefix: '',
    firstName: '',
    middleName: '',
    lastName: '',
    rdHeadName: '',
    depositDate: '22- Aug-2025',
    openingBalance: '',
    depositUnit: 'Months',
    depositPeriod: '',
    rate: '',
    amount: '',
    maturityDate: '22- Apr -2002',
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

  const save = useCallback(() => {
    console.log('RD Master saved:', data);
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
      depositDate: '22- Aug-2025',
      openingBalance: '',
      depositUnit: 'Months',
      depositPeriod: '',
      rate: '',
      amount: '',
      maturityDate: '22- Apr -2002',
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
