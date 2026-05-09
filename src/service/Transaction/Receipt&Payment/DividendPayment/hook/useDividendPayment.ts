import { useState, useCallback, useEffect } from 'react';
import dayjs from 'dayjs';
import { message } from 'antd';
import {
    DividendPaymentData,
    DividendPaymentHookReturn,
    DividendEntry
} from '../interface/DividendPaymentInterfaces';
import { apiService } from '../../../../../services/api';

export const useDividendPayment = (): DividendPaymentHookReturn => {
    const [formData, setFormData] = useState<DividendPaymentData>({
        memberNo: '',
        subDivision: '',
        paymentMode: 'cash',
        chequeDate: dayjs(),
        chequeNo: '',
        bankName: '',
        narration: ''
    });

    const [actualAmount, setActualAmount] = useState(0);
    const [bankBalance] = useState(0);
    const [data, setData] = useState<DividendEntry[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [showLookupModal, setShowLookupModal] = useState(false);

    const updateField = useCallback((field: keyof DividendPaymentData, value: any) => {
        setFormData(prev => ({
            ...prev,
            [field]: value
        }));
    }, []);

    const fetchPendingDividends = useCallback(async (memberNo: string) => {
        if (!memberNo) {
            setData([]);
            setActualAmount(0);
            return;
        }

        setIsLoading(true);
        try {
            const response = await apiService.getPendingDividends(memberNo);
            if (response.success && Array.isArray(response.data)) {
                const entries: DividendEntry[] = response.data.map((item: any) => ({
                    key: item.id?.toString() || '',
                    id: item.id,
                    wrNo: item.voucherNo || `DIV-${item.year}`,
                    year: item.year,
                    shareAmount: parseFloat(item.shareAmount || 0),
                    balance: parseFloat(item.shareAmount || 0),
                    rate: parseFloat(item.dividendRate || 0),
                    dividend: parseFloat(item.dividendAmount || 0),
                }));

                setData(entries);
                const total = entries.reduce((sum, item) => sum + item.dividend, 0);
                setActualAmount(total);

                if (entries.length > 0) {
                    message.success(`Found ${entries.length} pending dividend(s)`);
                } else {
                    message.info('No pending dividends for this member');
                }
            } else {
                setData([]);
                setActualAmount(0);
            }
        } catch (error) {
            console.error('Error fetching dividends:', error);
            message.error('Failed to fetch pending dividends');
        } finally {
            setIsLoading(false);
        }
    }, []);

    // Debounce fetch
    useEffect(() => {
        const timer = setTimeout(() => {
            if (formData.memberNo) {
                fetchPendingDividends(formData.memberNo);
            }
        }, 600);
        return () => clearTimeout(timer);
    }, [formData.memberNo, fetchPendingDividends]);

    const handleSave = useCallback(async () => {
        if (!formData.memberNo) {
            message.warning('Member number is required');
            return;
        }

        if (data.length === 0) {
            message.warning('No pending dividends to pay');
            return;
        }

        setIsLoading(true);
        try {
            const payload = {
                memberNo: formData.memberNo,
                dividendIds: data.map(d => parseInt(d.key)).filter(id => !isNaN(id)),
                totalAmount: actualAmount,
                paymentMode: formData.paymentMode,
                chequeNo: formData.paymentMode === 'bank' ? formData.chequeNo : null,
                chequeDate: formData.paymentMode === 'bank' ? (formData.chequeDate ? dayjs(formData.chequeDate).format('YYYY-MM-DD') : null) : null,
                bankName: formData.paymentMode === 'bank' ? formData.bankName : null,
                narration: formData.narration || 'Dividend Payment',
            };

            const response = await apiService.processDividendPayment(payload);

            if (response.success) {
                message.success('Dividend payment processed successfully!');
                handleReset();
            } else {
                message.error(response.error || 'Payment processing failed');
            }
        } catch (error) {
            console.error('Save error:', error);
            message.error('System error during payment processing');
        } finally {
            setIsLoading(false);
        }
    }, [formData, data, actualAmount]);

    const handleReset = useCallback(() => {
        setFormData({
            memberNo: '',
            subDivision: '',
            paymentMode: 'cash',
            chequeDate: dayjs(),
            chequeNo: '',
            bankName: '',
            narration: ''
        });
        setData([]);
        setActualAmount(0);
    }, []);

    const handleExit = useCallback(() => {
        if ((window as any).electron?.ipcRenderer) {
            (window as any).electron.ipcRenderer.send('close-window');
        }
    }, []);

    return {
        formData,
        actualAmount,
        bankBalance,
        data,
        isLoading,
        showLookupModal,
        setShowLookupModal,
        updateField,
        handleSave,
        handleReset,
        handleExit,
    };
};
