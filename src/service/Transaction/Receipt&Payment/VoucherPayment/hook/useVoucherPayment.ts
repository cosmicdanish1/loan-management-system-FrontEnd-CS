// hook/useVoucherPayment.ts

import { useState, useEffect, useCallback } from 'react';
import dayjs from 'dayjs';
import {
    VoucherPaymentData,
    PendingVoucher,
    VoucherPaymentHookReturn,
    PaymentEntry
} from '../interface/VoucherPaymentInterfaces';
import { API_ROUTES, API_BASE_URL } from '../../../../../services/apiVersionConfig';

export const useVoucherPayment = (): VoucherPaymentHookReturn => {
    const [formData, setFormData] = useState<VoucherPaymentData>({
        voucherNo: '',
        memberNo: '',
        subDivision: '',
        paymentType: 'payment',
        paymentMode: 'cash',
        chequeDate: dayjs('2015-04-01'),
        chequeNo: '',
        bankName: ''
    });

    const [actualAmount] = useState(0);
    const [bankBalance] = useState(0);
    const [pendingVouchers, setPendingVouchers] = useState<PendingVoucher[]>([]);
    const [isLoadingVouchers, setIsLoadingVouchers] = useState(false);
    const [selectedVoucher, setSelectedVoucher] = useState<PendingVoucher | null>(null);
    const [isPassModalOpen, setIsPassModalOpen] = useState(false);
    const data: PaymentEntry[] = [];

    const updateField = useCallback((field: keyof VoucherPaymentData, value: any) => {
        setFormData(prev => ({
            ...prev,
            [field]: value
        }));
    }, []);

    const fetchPendingVouchers = useCallback(async () => {
        setIsLoadingVouchers(true);
        try {
            console.log('📋 Fetching pending vouchers for Pass Transaction...');
            const endpoint = API_ROUTES.transactions.pendingVouchers();
            const response = await fetch(`${API_BASE_URL}${endpoint}`);
            if (response.ok) {
                const vouchers = await response.json();
                setPendingVouchers(Array.isArray(vouchers) ? vouchers : []);
                console.log(`✅ Fetched ${Array.isArray(vouchers) ? vouchers.length : 0} pending vouchers`);
            } else {
                console.error('Failed to fetch pending vouchers');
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

    const handlePassTransaction = useCallback((voucher: PendingVoucher) => {
        setSelectedVoucher(voucher);
        setIsPassModalOpen(true);
    }, []);

    const confirmPassTransaction = useCallback(async () => {
        if (!selectedVoucher) return;

        try {
            console.log(`🔒 Posting transaction for voucher: ${selectedVoucher.voucherNo}`);

            const endpoint = API_ROUTES.transactions.passTransaction(selectedVoucher.voucherNo);
            const response = await fetch(`${API_BASE_URL}${endpoint}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ postedBy: 'admin' })
            });

            if (!response.ok) {
                const errorText = await response.text();
                throw new Error(`Failed to post transaction: ${response.status} - ${errorText}`);
            }

            const result = await response.json();
            console.log('✅ Transaction posted successfully:', result);

            alert(
                `✅ Transaction Posted Successfully!\n\n` +
                `🔒 LOAN IS NOW ACTIVE AND LOCKED\n\n` +
                `📋 Loan Case: ${result.loanCaseNo}\n` +
                `🧾 Voucher: ${result.voucherNo}\n` +
                `👤 Member: ${result.memberName}\n` +
                `💰 Amount: ₹${result.amount.toLocaleString('en-IN')}\n` +
                `📅 Posted Date: ${new Date(result.postedDate).toLocaleString()}\n\n` +
                `⚠️ This action is IRREVERSIBLE\n` +
                `✅ Loan is now active in the system\n` +
                `✅ Financial entries posted to ledger\n` +
                `✅ Cash book updated`
            );

            setIsPassModalOpen(false);
            setSelectedVoucher(null);
            fetchPendingVouchers();

        } catch (error: any) {
            console.error('❌ Error posting transaction:', error);
            alert(`❌ Failed to post transaction.\n\nError: ${error.message}`);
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
            chequeDate: dayjs('2015-04-01'),
            chequeNo: '',
            bankName: ''
        });
    }, []);

    const handleSave = useCallback(() => {
        console.log("Saving Voucher Payment:", formData);
        alert("Functionality to be implemented");
    }, [formData]);

    const handleExit = useCallback(() => {
        if (window.electron?.ipcRenderer) {
            window.electron.ipcRenderer.send('close-window');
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
