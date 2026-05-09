import { useState, useCallback, useEffect, useRef } from 'react';
import { message } from 'antd';
import type { MemberBalanceData, MemberBalanceHookReturn, Wing } from '../interfaces/interface';
import { apiService } from '../../../../services/api';

const emptyForm = (): MemberBalanceData => ({
  shareOpBal: '', shareAmt: '',
  mdOpBal: '', mdAmt: '',
  cdOpBal: '', cdAmt: '',
  lnExecRec: '', suspBal: '',
  rlnOpBal: '', rlnAmt: '',
  elnOpBal: '', elnAmt: '',
});

export const useModifyMemberBalance = (): MemberBalanceHookReturn => {
  const [wing, setWing] = useState<string>('');
  const [wings, setWings] = useState<Wing[]>([]);
  const [memberNo, setMemberNo] = useState<string>('');
  const [memberName, setMemberName] = useState<string>('');
  const [memberIndex, setMemberIndex] = useState<number>(0);
  const [memberTotal, setMemberTotal] = useState<number>(0);
  const [formData, setFormData] = useState<MemberBalanceData>(emptyForm());

  // Ordered list of member numbers for navigation
  const memberListRef = useRef<string[]>([]);

  // Load wings + member list on mount
  useEffect(() => {
    // Load wings
    apiService.get('/utilities/divisions')
      .then(response => {
        const raw = Array.isArray(response.data) ? response.data : [];
        const wingMap = new Map<string, string>();
        raw.forEach((d: any) => {
          if (d.wingno) wingMap.set(String(d.wingno), d.name || `Wing ${d.wingno}`);
        });
        setWings(Array.from(wingMap.entries()).map(([id, name]) => ({ id, name })));
      })
      .catch(err => console.error('[ModifyMemberBalance] Failed to load wings:', err));

    // Load ordered member list for navigation
    apiService.get('/admin/member-funds/list')
      .then(response => {
        const list: string[] = Array.isArray(response.data) ? response.data : [];
        memberListRef.current = list;
        setMemberTotal(list.length);
      })
      .catch(err => console.error('[ModifyMemberBalance] Failed to load member list:', err));
  }, []);

  // Load a member's funds by member number
  const loadMember = useCallback(async (no: string, name?: string) => {
    if (!no || !no.trim()) return;
    setMemberNo(no);
    setMemberName(name || '');
    setFormData(emptyForm());

    // Update index in list
    const idx = memberListRef.current.indexOf(no);
    if (idx >= 0) setMemberIndex(idx + 1);

    // If no name provided, try to get it from member lookup
    if (!name) {
      apiService.lookupMembers(no, 1, 0)
        .then(r => {
          const members = Array.isArray(r.data) ? r.data : [];
          if (members.length > 0) setMemberName(members[0].memberName || '');
        })
        .catch(() => {});
    }

    try {
      const response = await apiService.getMemberFunds(parseInt(no));
      const data = response?.data;
      if (data) {
        setFormData({
          shareOpBal: (data.sharesOpeningBalance ?? 0).toString(),
          shareAmt: (data.sharesInstallment ?? 0).toString(),
          mdOpBal: (data.monthlyContributionOpeningBalance ?? 0).toString(),
          mdAmt: (data.monthlyContributionInstallment ?? 0).toString(),
          cdOpBal: (data.compulsoryDepositOpeningBalance ?? 0).toString(),
          cdAmt: (data.compulsoryDepositInstallment ?? 0).toString(),
          lnExecRec: (data.loanExecutionReceipt ?? 0).toString(),
          suspBal: (data.suspenseBalance ?? 0).toString(),
          rlnOpBal: (data.rlnOpBal ?? 0).toString(),
          rlnAmt: (data.rlnAmt ?? 0).toString(),
          elnOpBal: (data.elnOpBal ?? 0).toString(),
          elnAmt: (data.elnAmt ?? 0).toString(),
        });
      }
    } catch (err) {
      console.error('[ModifyMemberBalance] Failed to fetch funds:', err);
      message.error('Failed to load member balances');
    }
  }, []);

  const handleMemberSelect = useCallback((no: string, memberData?: any) => {
    // Always use the actual member number from memberData, not the search string
    const actualNo = memberData?.memberNo || no;
    loadMember(actualNo, memberData?.memberName);
  }, [loadMember]);

  const navigateMember = useCallback((direction: 'first' | 'prev' | 'next' | 'last') => {
    const list = memberListRef.current;
    if (list.length === 0) return;

    let idx = memberListRef.current.indexOf(memberNo);
    if (idx < 0) idx = 0;

    let newIdx = idx;
    switch (direction) {
      case 'first': newIdx = 0; break;
      case 'prev':  newIdx = Math.max(0, idx - 1); break;
      case 'next':  newIdx = Math.min(list.length - 1, idx + 1); break;
      case 'last':  newIdx = list.length - 1; break;
    }

    if (newIdx !== idx || direction === 'first' || direction === 'last') {
      loadMember(list[newIdx]);
    }
  }, [memberNo, loadMember]);

  const save = useCallback(async () => {
    if (!memberNo || !memberNo.trim()) {
      message.warning('Please select a member first');
      return;
    }

    const payload = {
      sharesOpeningBalance: parseFloat(formData.shareOpBal) || 0,
      sharesInstallment: parseFloat(formData.shareAmt) || 0,
      monthlyContributionOpeningBalance: parseFloat(formData.mdOpBal) || 0,
      monthlyContributionInstallment: parseFloat(formData.mdAmt) || 0,
      compulsoryDepositOpeningBalance: parseFloat(formData.cdOpBal) || 0,
      compulsoryDepositInstallment: parseFloat(formData.cdAmt) || 0,
      loanExecutionReceipt: parseFloat(formData.lnExecRec) || 0,
      suspenseBalance: parseFloat(formData.suspBal) || 0,
      rlnOpBal: parseFloat(formData.rlnOpBal) || 0,
      rlnAmt: parseFloat(formData.rlnAmt) || 0,
      elnOpBal: parseFloat(formData.elnOpBal) || 0,
      elnAmt: parseFloat(formData.elnAmt) || 0,
    };

    try {
      const response = await apiService.updateMemberFunds(parseInt(memberNo), payload);
      if (response.success) {
        message.success('Member balance saved successfully');
      } else {
        message.error(response.error || 'Failed to save balance');
      }
    } catch (error: any) {
      message.error(error.message || 'An error occurred');
    }
  }, [formData, memberNo]);

  const reset = useCallback(() => {
    if (memberNo) {
      loadMember(memberNo, memberName);
      message.info('Reverted to saved values');
    } else {
      setFormData(emptyForm());
    }
  }, [memberNo, memberName, loadMember]);

  return {
    formData, setFormData,
    wing, setWing, wings,
    memberNo, memberName,
    memberIndex, memberTotal,
    handleMemberSelect,
    navigateMember,
    save, reset,
  };
};
