import { useState, useCallback, useEffect, useMemo } from 'react';
import dayjs from 'dayjs';
import {
    ReceiptData,
    ReceiptHookReturn,
    ReceiptEntry
} from '../interface/ReceiptInterfaces';
import apiService from '../../../../../services/api';
import { message } from 'antd';

export const useReceipt = (): ReceiptHookReturn => {
    const [formData, setFormData] = useState<ReceiptData>({
        receiptType: 'receipt',
        memberNo: '',
        memberName: '',
        office: '',
        selectedMonth: dayjs().format('MMM').toUpperCase(),
        selectedYear: dayjs().year().toString(),
        paymentMode: 'cash',
        chequeDate: dayjs(),
        chequeNo: '',
        bankName: '',
        customerBankName: '',
        narration: ''
    });

    const [flnBal, setFlnBal] = useState(0.00);
    const [elnBal, setElnBal] = useState(0.00);
    const [flnBalIntl, setFlnBalIntl] = useState(0.00);
    const [bankBalance] = useState(0);
    const [isLoading, setIsLoading] = useState(false);
    const [showLookupModal, setShowLookupModal] = useState(false);
    const [data, setData] = useState<ReceiptEntry[]>([]);

    const actualAmount = useMemo(() => {
        return data.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
    }, [data]);

    const updateField = useCallback((field: keyof ReceiptData, value: any) => {
        setFormData(prev => ({
            ...prev,
            [field]: value
        }));
    }, []);

    const updateEntry = useCallback((key: string, amount: number) => {
        setData(prev => prev.map(item =>
            item.key === key ? { ...item, amount } : item
        ));
    }, []);

    const fetchMemberData = useCallback(async (mNo: string) => {
        if (!mNo) return;
        setIsLoading(true);
        try {
            const balanceResponse = await apiService.getMemberBalanceV2(mNo);
            if (balanceResponse.success && balanceResponse.data) {
                const bal = balanceResponse.data;
                setFormData(prev => ({
                    ...prev,
                    memberName: bal.memberInfo.memberName,
                    office: bal.memberInfo.officeName
                }));

                // Map balance items to allocation ledger
                const items: ReceiptEntry[] = (bal.balanceItems || []).map((bi: any, idx: number) => ({
                    key: `bal-${idx}`,
                    code: bi.code,
                    name: bi.headName,
                    amount: 0,
                    rdSrNo: bi.code === 'RD' ? 'RD-MOCK' : ''
                }));

                // Separate specific loan balances for display with safety checks
                setFlnBal(bal.loans?.balances?.RLN || 0);
                setElnBal(bal.loans?.balances?.ELN || 0);
                setFlnBalIntl(0);

                setData(items);
            } else {
                message.error('Member lookup failed: ' + (balanceResponse.error || 'Identity not found'));
                setFormData(prev => ({ ...prev, memberName: '', office: '' }));
                setData([]);
                setFlnBal(0);
                setElnBal(0);
            }
        } catch (error) {
            console.error('Error fetching member data:', error);
            message.error('System failure during member retrieval');
        } finally {
            setIsLoading(false);
        }
    }, []);

    // Effect to trigger fetch when memberNo is entered manually (blur or debounced)
    // For now, let's rely on manual trigger or updateField calling it
    useEffect(() => {
        if (formData.memberNo?.length >= 3) {
            const timer = setTimeout(() => {
                fetchMemberData(formData.memberNo);
            }, 600);
            return () => clearTimeout(timer);
        }
    }, [formData.memberNo, fetchMemberData]);

    const handleCancel = useCallback(() => {
        setFormData({
            receiptType: 'receipt',
            memberNo: '',
            memberName: '',
            office: '',
            selectedMonth: dayjs().format('MMM').toUpperCase(),
            selectedYear: dayjs().year().toString(),
            paymentMode: 'cash',
            chequeDate: dayjs(),
            chequeNo: '',
            bankName: '',
            customerBankName: '',
            narration: ''
        });
        setData([]);
        setFlnBal(0);
        setElnBal(0);
        setFlnBalIntl(0);
    }, []);

    const handleSave = useCallback(async () => {
        if (!formData.memberNo) {
            message.warning('Member identification required');
            return;
        }

        if (actualAmount <= 0) {
            message.warning('Net receivable must be greater than zero');
            return;
        }

        setIsLoading(true);
        try {
            const payload = {
                voucherType: 'RECEIPT',
                voucherDate: new Date(),
                memberId: formData.memberNo,
                paymentMethod: formData.paymentMode.toUpperCase(),
                description: formData.narration || `Receipt from member ${formData.memberNo}`,
                chequeNumber: formData.paymentMode === 'bank' ? formData.chequeNo : null,
                chequeDate: formData.paymentMode === 'bank' ? (formData.chequeDate ? dayjs(formData.chequeDate).toDate() : null) : null,
                bankName: formData.paymentMode === 'bank' ? formData.bankName : null,
                transactions: data.filter(item => item.amount > 0).map(item => ({
                    code: item.code,
                    amount: item.amount,
                    description: item.name,
                    rdSrNo: item.rdSrNo
                }))
            };

            const response = await apiService.createVoucher(payload);
            if (response.success) {
                message.success(`Receipt committed successfully. Reference: ${response.data?.voucherNumber || 'RV-TRN'}`);
                handleCancel();
            } else {
                message.error(response.error || 'Failed to commit receipt');
            }
        } catch (error: any) {
            console.error('Commit error:', error);
            message.error('Transaction commitment phase failed');
        } finally {
            setIsLoading(false);
        }
    }, [formData, data, actualAmount, handleCancel]);

    const handleExit = useCallback(() => {
        if (window.electronAPI?.closeWindow) {
            window.electronAPI.closeWindow();
        } else {
            console.warn('Exit only supported in desktop environment');
        }
    }, []);

    return {
        formData,
        flnBal,
        elnBal,
        flnBalIntl,
        actualAmount,
        bankBalance,
        data,
        isLoading,
        showLookupModal,
        setShowLookupModal,
        updateField,
        updateEntry,
        handleSave,
        handleCancel,
        handleExit,
    };
};
