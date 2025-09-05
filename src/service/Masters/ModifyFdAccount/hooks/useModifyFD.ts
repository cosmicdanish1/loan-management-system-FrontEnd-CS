import { useState, useCallback } from 'react';
import type { ModifyFDData, ModifyFDHookReturn, NomineeDetail } from '../interfaces/interface';

export const useModifyFD = (): ModifyFDHookReturn => {
  const [data, setData] = useState<ModifyFDData>({
    selectFD: '',
    prefix: '',
    firstName: '',
    middleName: '',
    lastName: '',
    certificateNo: '',
    depositDate: '22- Aug-2025',
    rate: '',
    depositUnit: '',
    depositPeriod: '',
    maturityDate: '22- Aug-2025',
    modeOfPayment: '',
    fdAmount: '',
    maturityAmount: '',
    intAmount: '',
    interestBalance: '',
    lastIntPaymentDate: '22- Aug-2025',
    interestPaid: '',
    status: '',
    nominees: []
  });

  const updateSelectFD = useCallback((value: string) => {
    setData((prev: ModifyFDData) => ({ ...prev, selectFD: value }));
  }, []);

  const updatePrefix = useCallback((value: string) => {
    setData((prev: ModifyFDData) => ({ ...prev, prefix: value }));
  }, []);

  const updateFirstName = useCallback((value: string) => {
    setData((prev: ModifyFDData) => ({ ...prev, firstName: value }));
  }, []);

  const updateMiddleName = useCallback((value: string) => {
    setData((prev: ModifyFDData) => ({ ...prev, middleName: value }));
  }, []);

  const updateLastName = useCallback((value: string) => {
    setData((prev: ModifyFDData) => ({ ...prev, lastName: value }));
  }, []);

  const updateCertificateNo = useCallback((value: string) => {
    setData((prev: ModifyFDData) => ({ ...prev, certificateNo: value }));
  }, []);

  const updateDepositDate = useCallback((value: string) => {
    setData((prev: ModifyFDData) => ({ ...prev, depositDate: value }));
  }, []);

  const updateRate = useCallback((value: string) => {
    setData((prev: ModifyFDData) => ({ ...prev, rate: value }));
  }, []);

  const updateDepositUnit = useCallback((value: string) => {
    setData((prev: ModifyFDData) => ({ ...prev, depositUnit: value }));
  }, []);

  const updateDepositPeriod = useCallback((value: string) => {
    setData((prev: ModifyFDData) => ({ ...prev, depositPeriod: value }));
  }, []);

  const updateMaturityDate = useCallback((value: string) => {
    setData((prev: ModifyFDData) => ({ ...prev, maturityDate: value }));
  }, []);

  const updateModeOfPayment = useCallback((value: string) => {
    setData((prev: ModifyFDData) => ({ ...prev, modeOfPayment: value }));
  }, []);

  const updateFdAmount = useCallback((value: string) => {
    setData((prev: ModifyFDData) => ({ ...prev, fdAmount: value }));
  }, []);

  const updateMaturityAmount = useCallback((value: string) => {
    setData((prev: ModifyFDData) => ({ ...prev, maturityAmount: value }));
  }, []);

  const updateIntAmount = useCallback((value: string) => {
    setData((prev: ModifyFDData) => ({ ...prev, intAmount: value }));
  }, []);

  const updateInterestBalance = useCallback((value: string) => {
    setData((prev: ModifyFDData) => ({ ...prev, interestBalance: value }));
  }, []);

  const updateLastIntPaymentDate = useCallback((value: string) => {
    setData((prev: ModifyFDData) => ({ ...prev, lastIntPaymentDate: value }));
  }, []);

  const updateInterestPaid = useCallback((value: string) => {
    setData((prev: ModifyFDData) => ({ ...prev, interestPaid: value }));
  }, []);

  const updateStatus = useCallback((value: string) => {
    setData((prev: ModifyFDData) => ({ ...prev, status: value }));
  }, []);

  const addNominee = useCallback(() => {
    const newNominee: NomineeDetail = {
      id: Date.now().toString(),
      name: '',
      address: '',
      age: '',
      relation: ''
    };
    setData((prev: ModifyFDData) => ({ ...prev, nominees: [...prev.nominees, newNominee] }));
  }, []);

  const removeNominee = useCallback((id: string) => {
    setData((prev: ModifyFDData) => ({ 
      ...prev, 
      nominees: prev.nominees.filter((n: NomineeDetail) => n.id !== id) 
    }));
  }, []);

  const updateNominee = useCallback((id: string, field: keyof Omit<NomineeDetail, 'id'>, value: string) => {
    setData((prev: ModifyFDData) => ({
      ...prev,
      nominees: prev.nominees.map((nominee: NomineeDetail) =>
        nominee.id === id ? { ...nominee, [field]: value } : nominee
      )
    }));
  }, []);

  const save = useCallback(() => {
    console.log('Modify FD saved:', data);
  }, [data]);

  const reset = useCallback((): void => {
    setData({
      selectFD: '',
      prefix: '',
      firstName: '',
      middleName: '',
      lastName: '',
      certificateNo: '',
      depositDate: '22- Aug-2025',
      rate: '',
      depositUnit: '',
      depositPeriod: '',
      maturityDate: '22- Aug-2025',
      modeOfPayment: '',
      fdAmount: '',
      maturityAmount: '',
      intAmount: '',
      interestBalance: '',
      lastIntPaymentDate: '22- Aug-2025',
      interestPaid: '',
      status: '',
      nominees: []
    } as ModifyFDData);
  }, []);

  return {
    data,
    updateSelectFD,
    updatePrefix,
    updateFirstName,
    updateMiddleName,
    updateLastName,
    updateCertificateNo,
    updateDepositDate,
    updateRate,
    updateDepositUnit,
    updateDepositPeriod,
    updateMaturityDate,
    updateModeOfPayment,
    updateFdAmount,
    updateMaturityAmount,
    updateIntAmount,
    updateInterestBalance,
    updateLastIntPaymentDate,
    updateInterestPaid,
    updateStatus,
    addNominee,
    removeNominee,
    updateNominee,
    save,
    reset
  };
};
