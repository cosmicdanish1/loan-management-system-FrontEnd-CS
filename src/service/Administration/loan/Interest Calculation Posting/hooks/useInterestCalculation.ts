import { useState, useCallback, useEffect } from 'react';
import dayjs from 'dayjs';
import type { InterestCalculationData, MemberRecord } from '../types/types';
import { API_BASE_URL, getApiBaseUrl } from '../../../../../services/apiVersionConfig';
import { message } from 'antd';

export const useInterestCalculation = () => {
  const [formData, setFormData] = useState<InterestCalculationData>({
    calcInterestFor: 'all_members',
    fromDate: dayjs().subtract(1, 'month').format('YYYY-MM-DD'),
    toDate: dayjs().format('YYYY-MM-DD'),
    memberNo: '',
    memberName: '',
    postDate: dayjs().format('YYYY-MM-DD'),
    interestRate: 4.0, // Default 4%
  });

  const [memberRecords, setMemberRecords] = useState<MemberRecord[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isLookupOpen, setIsLookupOpen] = useState(false);

  // Fetch current interest rate on load
  useEffect(() => {
    const fetchCurrentRate = async () => {
      try {
        const response = await fetch(`${await getApiBaseUrl()}/interest/current-rate`);
        if (response.ok) {
          const data = await response.json();
          setFormData(prev => ({ ...prev, interestRate: data.rate }));
        }
      } catch (err) {
        console.error('Error fetching interest rate:', err);
      }
    };
    fetchCurrentRate();
  }, []);

  const handleInputChange = useCallback((name: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  }, []);

  const handleMemberLookup = useCallback(() => {
    setIsLookupOpen(true);
  }, []);

  const handleMemberSelect = useCallback((member: any) => {
    const memberNo = member.memberNo || member.mbno || member.memberNumber || '';
    const memberName = member.memberName || member.name || '';
    setFormData(prev => ({
      ...prev,
      memberNo: memberNo,
      memberName: memberName
    }));
    setIsLookupOpen(false);
  }, []);

  // Preview Interest List
  const handlePrintList = useCallback(async () => {
    try {
      setIsLoading(true);
      setMemberRecords([]);

      const payload: Record<string, any> = {
        fromDate: formData.fromDate,
        toDate: formData.toDate,
        interestRate: Number(formData.interestRate || 4),
        accountHead: 'A1001',
        ...(formData.calcInterestFor === 'specific_member' && formData.memberNo
          ? { memberNo: formData.memberNo }
          : {}),
      };

      const endpoint = formData.calcInterestFor === 'yearly_fund_process'
        ? `${await getApiBaseUrl()}/interest/preview-yearly-fund`
        : `${await getApiBaseUrl()}/interest/preview-calculation`;

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to fetch preview');
      }

      const data = await response.json();

      // Map backend calculations to frontend MemberRecord structure
      const records: MemberRecord[] = data.memberCalculations.map((calc: any, index: number) => ({
        srNo: index + 1,
        mbNo: calc.memberNumber,
        name: calc.memberName,
        openBal: calc.openingBalance,
        debit: calc.totalDebit,
        credit: calc.totalCredit,
        balance: calc.closingBalance,
        interest: calc.interestAmount
      }));

      setMemberRecords(records);
      message.success(`Found ${records.length} records for preview`);
    } catch (err: any) {
      message.error(err.message || 'Error fetching interest preview');
      console.error('Preview error:', err);
    } finally {
      setIsLoading(false);
    }
  }, [formData]);

  // Post Transaction
  const handlePost = useCallback(async () => {
    try {
      setIsLoading(true);

      const payload: Record<string, any> = {
        fromDate: formData.fromDate,
        toDate: formData.toDate,
        interestRate: Number(formData.interestRate || 4),
        accountHead: 'A1001',
        narration: `Interest posting for period ${formData.fromDate} to ${formData.toDate}`,
        ...(formData.calcInterestFor === 'specific_member' && formData.memberNo
          ? { memberNo: formData.memberNo }
          : {}),
      };

      const endpoint = formData.calcInterestFor === 'yearly_fund_process'
        ? `${await getApiBaseUrl()}/interest/process-yearly-fund`
        : `${await getApiBaseUrl()}/interest/update-saving-interest`;

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to post interest');
      }

      const data = await response.json();
      message.success(`Successfully posted interest of ₹${data.totalInterestAmount} for ${data.totalMembers} members`);

      // Clear data after successful post
      setMemberRecords([]);
    } catch (err: any) {
      message.error(err.message || 'Error posting interest');
      console.error('Post error:', err);
    } finally {
      setIsLoading(false);
    }
  }, [formData]);

  const resetForm = useCallback(() => {
    setFormData({
      calcInterestFor: 'all_members',
      fromDate: dayjs().subtract(1, 'month').format('YYYY-MM-DD'),
      toDate: dayjs().format('YYYY-MM-DD'),
      memberNo: '',
      memberName: '',
      postDate: dayjs().format('YYYY-MM-DD'),
      interestRate: 4.0,
    });
    setMemberRecords([]);
  }, []);

  return {
    formData,
    memberRecords,
    isLoading,
    handleInputChange,
    handleMemberLookup,
    handlePrintList,
    handlePost,
    resetForm,
    isLookupOpen,
    setIsLookupOpen,
    handleMemberSelect
  };
};
