import { useState, useEffect, useCallback, useMemo } from 'react';
import dayjs from 'dayjs';
import {
    VoucherPaymentData,
    PendingVoucher,
    VoucherPaymentHookReturn,
    PaymentEntry
} from '../interface/VoucherPaymentInterfaces';
import apiService from '../../../../../services/api';
import { message } from 'antd';

export const useVoucherPayment = (): VoucherPaymentHookReturn => {
    const [formData, setFormData] = useState<VoucherPaymentData>({
        voucherNo: '',
        memberNo: '',
        subDivision: '',
        paymentType: 'payment',
        paymentMode: 'cash',
        chequeDate: dayjs(),
        chequeNo: '',
        bankName: ''
    });

    const [pendingVouchers, setPendingVouchers] = useState<PendingVoucher[]>([]);
    const [isLoadingVouchers, setIsLoadingVouchers] = useState(false);
    const [selectedVoucher, setSelectedVoucher] = useState<PendingVoucher | null>(null);
    const [isPassModalOpen, setIsPassModalOpen] = useState(false);

    const fetchPendingVouchers = useCallback(async () => {
        setIsLoadingVouchers(true);
        try {
            const response = await apiService.getPendingVouchers();
            if (response.success && response.data) {
                setPendingVouchers(response.data);
            } else {
                setPendingVouchers([]);
            }
        } catch (error) {
            console.error('Error fetching pending vouchers:', error);
            setPendingVouchers([]);
        } finally {
            setIsLoadingVouchers(false);
        }
    }, []);

    useEffect(() => {
        fetchPendingVouchers();
    }, [fetchPendingVouchers]);

    // Derived State: Transaction breakdown rows for the selected voucher
    const data = useMemo<PaymentEntry[]>(() => {
        if (!formData.voucherNo) return [];
        const voucher = pendingVouchers.find(v => v.voucherNo === formData.voucherNo);
        if (!voucher || !voucher.breakdown) return [];

        return voucher.breakdown.map(b => ({
            key: b.srNo,
            code: b.code || 'GL-ACC',
            name: b.name,
            amount: b.amount
        }));
    }, [formData.voucherNo, pendingVouchers]);

    const actualAmount = useMemo(() => {
        return data.reduce((acc, curr) => acc + curr.amount, 0);
    }, [data]);

    const bankBalance = 2450000; // This should ideally come from an API if needed

    const updateField = useCallback((field: keyof VoucherPaymentData, value: any) => {
        setFormData(prev => {
            const next = { ...prev, [field]: value };

            // Auto-populate when voucher is selected
            if (field === 'voucherNo' && value) {
                const selected = pendingVouchers.find(v => v.voucherNo === value);
                if (selected) {
                    return {
                        ...next,
                        memberNo: selected.memberNo || '',
                        subDivision: selected.loanType || 'GENERAL',
                        paymentMode: selected.paymentMode?.toLowerCase() || 'cash'
                    };
                }
            }
            return next;
        });
    }, [pendingVouchers]);

    const handlePassTransaction = useCallback((voucher: PendingVoucher) => {
        setSelectedVoucher(voucher);
        // Also update form to show what's being passed
        updateField('voucherNo', voucher.voucherNo);
        setIsPassModalOpen(true);
    }, [updateField]);

    const confirmPassTransaction = useCallback(async () => {
        if (!selectedVoucher) return;

        setIsLoadingVouchers(true);
        try {
            const response = await apiService.passTransaction(selectedVoucher.voucherNo);

            if (response.success) {
                message.success(`Transaction ${selectedVoucher.voucherNo} posted and locked successfully.`);
                setIsPassModalOpen(false);
                setSelectedVoucher(null);
                setFormData(prev => ({ ...prev, voucherNo: '' })); // Reset selection
                fetchPendingVouchers();
            } else {
                message.error(response.error || 'Failed to post transaction');
            }
        } catch (error: any) {
            console.error('Posting Error:', error);
            message.error('Critical failure during transaction posting phase');
        } finally {
            setIsLoadingVouchers(false);
        }
    }, [selectedVoucher, fetchPendingVouchers]);

    const closePassModal = useCallback(() => {
        setIsPassModalOpen(false);
    }, []);

    const handleClear = useCallback(() => {
        setFormData({
            voucherNo: '',
            memberNo: '',
            subDivision: '',
            paymentType: 'payment',
            paymentMode: 'cash',
            chequeDate: dayjs(),
            chequeNo: '',
            bankName: ''
        });
        fetchPendingVouchers();
    }, [fetchPendingVouchers]);

    const handleSave = useCallback(() => {
        if (!formData.voucherNo) {
            message.warning('Please select a voucher to commit payment');
            return;
        }
        // In this screen, "Save" is equivalent to "Pass" if we are authorizing
        // Or if it's meant to record additional payment info, we'd call a different API.
        // Given the UI, let's trigger the pass workflow.
        const voucher = pendingVouchers.find(v => v.voucherNo === formData.voucherNo);
        if (voucher) handlePassTransaction(voucher);
    }, [formData.voucherNo, pendingVouchers, handlePassTransaction]);

    const handleExit = useCallback(() => {
        if (window.electronAPI?.closeWindow) {
            window.electronAPI.closeWindow();
        } else {
            console.warn('Close window only available in Electron');
        }
    }, []);

    return {
        formData,
        actualAmount,
        bankBalance,
        pendingVouchers,
        isLoadingVouchers,
        isPassModalOpen,
        selectedVoucher,
        updateField,
        fetchPendingVouchers,
        handlePassTransaction,
        confirmPassTransaction,
        closePassModal,
        handleClear,
        handleSave,
        handleExit,
        data
    };
};
