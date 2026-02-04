import { useState, useCallback, useEffect } from 'react';
import { message } from 'antd';
import dayjs from 'dayjs';
import type { ModifyFDData, ModifyFDHookReturn, NomineeDetail } from '../interfaces/interface';
import { apiService } from '../../../../services/api';

export const useModifyFD = (): ModifyFDHookReturn => {
  const [data, setData] = useState<ModifyFDData>({
    selectFD: '',
    prefix: '',
    firstName: '',
    middleName: '',
    lastName: '',
    certificateNo: '',
    depositDate: dayjs().format('DD- MMM-YYYY'),
    rate: '',
    depositUnit: '',
    depositPeriod: '',
    maturityDate: dayjs().add(12, 'months').format('DD- MMM-YYYY'),
    modeOfPayment: '',
    fdAmount: '',
    maturityAmount: '',
    intAmount: '',
    interestBalance: '',
    lastIntPaymentDate: dayjs().format('DD- MMM-YYYY'),
    interestPaid: '',
    status: '',
    nominees: []
  });

  // Fetch FD details when Account Number (selectFD) changes
  useEffect(() => {
    if (data.selectFD && data.selectFD.length > 0) {
      // Debounce or verify it's a valid ID before calling
      const fetchFd = async () => {
        try {
          const response = await apiService.getFdAccount(data.selectFD);
          if (response.success && response.data) {
            const fd = response.data;
            setData(prev => ({
              ...prev,
              prefix: fd.prefix || '',
              firstName: fd.firstName || '',
              middleName: fd.middleName || '',
              lastName: fd.lastName || '',
              certificateNo: fd.certificateNo || '',
              depositDate: fd.depositDate ? dayjs(fd.depositDate).format('DD- MMM-YYYY') : '',
              rate: fd.rate ? fd.rate.toString() : '',
              depositUnit: fd.depositUnit ? fd.depositUnit.toString() : '',
              depositPeriod: fd.depositPeriod ? fd.depositPeriod.toString() : '',
              maturityDate: fd.maturityDate ? dayjs(fd.maturityDate).format('DD- MMM-YYYY') : '',
              modeOfPayment: fd.modeOfPayment ? fd.modeOfPayment.toString() : '',
              fdAmount: fd.fdAmount ? fd.fdAmount.toString() : '',
              maturityAmount: fd.maturityAmount ? fd.maturityAmount.toString() : '',
              intAmount: fd.interestAmount ? fd.interestAmount.toString() : '',
              interestBalance: fd.interestBalance ? fd.interestBalance.toString() : '',
              lastIntPaymentDate: fd.lastIntPaymentDate ? dayjs(fd.lastIntPaymentDate).format('DD- MMM-YYYY') : '',
              interestPaid: fd.interestPaid ? fd.interestPaid.toString() : '',
              status: fd.status || '',
              // Map single nominee from DB to nominees array
              nominees: fd.nominee ? [{
                id: '1',
                name: fd.nominee,
                age: fd.nomineeAge || '',
                address: fd.nomineeAddress || '',
                relation: fd.nomineeRelation || ''
              }] : []
            }));
          }
        } catch (error) {
          console.error("Error fetching FD:", error);
          // message.error('FD Account not found'); // Optional: noisy if typing
        }
      };
      fetchFd();
    }
  }, [data.selectFD]);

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
    // DB only supports one nominee, but we keep UI behavior. Only 1st will be saved.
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

  const save = useCallback(async () => {
    if (!data.selectFD) {
      message.warning('Please enter an FD Account Number');
      return;
    }

    try {
      const payload: any = {
        prefix: data.prefix,
        firstName: data.firstName,
        middleName: data.middleName,
        lastName: data.lastName,
        certificateNo: data.certificateNo,
        rate: parseFloat(data.rate) || 0,
        depositUnit: parseInt(data.depositUnit) || 0,
        depositPeriod: parseFloat(data.depositPeriod) || 0,
        fdAmount: parseFloat(data.fdAmount) || 0,
        maturityAmount: parseFloat(data.maturityAmount) || 0,
        interestAmount: parseFloat(data.intAmount) || 0,
        interestBalance: parseFloat(data.interestBalance) || 0,
        interestPaid: parseFloat(data.interestPaid) || 0,
        status: data.status,
        modeOfPayment: parseInt(data.modeOfPayment) || 0,
      };

      // Date conversions (DD- MMM-YYYY to YYYY-MM-DD or ISO)
      // Ideally backend handles ISO, so we parse input
      // Note: Frontend format 'DD- MMM-YYYY' is handled by DayJS
      const parseDate = (dStr: string) => {
        const d = dayjs(dStr, 'DD- MMM-YYYY');
        return d.isValid() ? d.toDate() : null;
      };

      if (data.depositDate) payload.depositDate = parseDate(data.depositDate);
      if (data.maturityDate) payload.maturityDate = parseDate(data.maturityDate);
      if (data.lastIntPaymentDate) payload.lastIntPaymentDate = parseDate(data.lastIntPaymentDate);

      // Nominee (Take the first one)
      if (data.nominees.length > 0) {
        const n = data.nominees[0];
        payload.nominee = n.name;
        payload.nomineeAge = n.age;
        payload.nomineeAddress = n.address;
        payload.nomineeRelation = n.relation;
      }

      const response = await apiService.updateFdAccount(data.selectFD, payload);
      if (response.success) {
        message.success('FD Account updated successfully');
      } else {
        message.error(response.message || 'Failed to update FD Account');
      }

    } catch (error: any) {
      console.error("Save error", error);
      message.error(error.message || 'An error occurred while saving');
    }
  }, [data]);

  const reset = useCallback((): void => {
    setData({
      selectFD: '',
      prefix: '',
      firstName: '',
      middleName: '',
      lastName: '',
      certificateNo: '',
      depositDate: dayjs().format('DD- MMM-YYYY'),
      rate: '',
      depositUnit: '',
      depositPeriod: '',
      maturityDate: dayjs().add(12, 'months').format('DD- MMM-YYYY'),
      modeOfPayment: '',
      fdAmount: '',
      maturityAmount: '',
      intAmount: '',
      interestBalance: '',
      lastIntPaymentDate: dayjs().format('DD- MMM-YYYY'),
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
