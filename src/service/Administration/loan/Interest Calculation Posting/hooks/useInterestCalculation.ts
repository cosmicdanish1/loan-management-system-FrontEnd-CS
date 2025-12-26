import { useState, useCallback } from 'react';
import type { InterestCalculationData, MemberRecord } from '../types/types';

export const useInterestCalculation = () => {
  const [formData, setFormData] = useState<InterestCalculationData>({
    calcInterestFor: '',
    fromDate: '2001-12-26',
    toDate: '2015-04-01',
    memberNo: '',
    postDate: '2015-04-01',
  });

  const [memberRecords, setMemberRecords] = useState<MemberRecord[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const handleInputChange = useCallback((name: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  }, []);

  const handleMemberLookup = useCallback(() => {
    console.log('Opening member lookup...');
    // In a real application, this would open a member lookup dialog
  }, []);

  const handlePrintList = useCallback(() => {
    console.log('Printing list with data:', formData);
    setIsLoading(true);
    
    // Simulate API call to fetch member records
    setTimeout(() => {
      const mockData: MemberRecord[] = [
        {
          srNo: 1,
          mbNo: 'MB001',
          name: 'John Doe',
          openBal: 10000,
          debit: 2000,
          credit: 500,
          balance: 11500,
          interest: 575
        },
        {
          srNo: 2,
          mbNo: 'MB002',
          name: 'Jane Smith',
          openBal: 15000,
          debit: 3000,
          credit: 1000,
          balance: 17000,
          interest: 850
        }
      ];
      setMemberRecords(mockData);
      setIsLoading(false);
    }, 1000);
  }, [formData]);

  const handlePost = useCallback(() => {
    console.log('Posting interest calculations...', {
      formData,
      memberRecords
    });
    // In a real application, this would post the calculations to the backend
  }, [formData, memberRecords]);

  const resetForm = useCallback(() => {
    setFormData({
      calcInterestFor: '',
      fromDate: '2001-12-26',
      toDate: '2015-04-01',
      memberNo: '',
      postDate: '2015-04-01',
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
  };
};
