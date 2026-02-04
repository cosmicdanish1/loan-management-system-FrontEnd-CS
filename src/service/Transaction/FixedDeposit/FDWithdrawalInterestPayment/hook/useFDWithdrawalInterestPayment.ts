import { useState, useCallback, useEffect } from 'react';
import dayjs from 'dayjs';
import { message } from 'antd';
import { apiService } from '../../../../../services/api';
import {
    FDWithdrawalData,
    FDWithdrawalHookReturn,
    FDEntry
} from '../interface/FDWithdrawalInterestPaymentInterfaces';

export const useFDWithdrawalInterestPayment = (): FDWithdrawalHookReturn => {
    const [formData, setFormData] = useState<FDWithdrawalData>({
        voucherNo: '',
        fdOption: 'interest',
        memberNo: '',
        certNo: '',
        officeNo: '',
        fdCertNo: '',
        depositDate: '',
        rate: '',
        depositUnit: '',
        depPer: '',
        maturityDate: '',
        fdInterest: '',
        lastIntPaidDate: '',
        fdAmount: '',
        interestPaid: '',
        intPaymentMode: '',
        maturityAmount: '',
        paymentMode: 'cash',
        chequeDate: dayjs(),
        chequeNo: '',
        bankName: '',
        narration: ''
    });

    const [actualAmount, setActualAmount] = useState(0);
    const [bankBalance, setBankBalance] = useState(0);
    const [showLookupModal, setShowLookupModal] = useState(false);
    const [memberFDs, setMemberFDs] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);

    // Filtered data for table
    const data: FDEntry[] = memberFDs.map(fd => ({
        key: fd.certNo,
        acNo: fd.acNo,
        certNo: fd.certNo,
        amount: parseFloat(fd.amount),
        rate: parseFloat(fd.rate),
        lastPayDate: fd.lastPayDate ? dayjs(fd.lastPayDate).format('DD-MMM-YYYY') : '-',
        interest: parseFloat(fd.interest || 0)
    }));

    const updateField = useCallback((field: keyof FDWithdrawalData, value: any) => {
        setFormData(prev => ({
            ...prev,
            [field]: value
        }));
    }, []);

    const fetchMemberFDs = useCallback(async (mbNo: string) => {
        if (!mbNo) return;
        setLoading(true);
        try {
            const res = await apiService.getMemberActiveFDs(mbNo);
            if (res.success && Array.isArray(res.data)) {
                setMemberFDs(res.data);
                message.success(`Found ${res.data.length} active FDs`);
            } else {
                setMemberFDs([]);
                message.info('No active FDs found');
            }
        } catch (error) {
            console.error(error);
            message.error('Failed to fetch FDs');
        } finally {
            setLoading(false);
        }
    }, []);

    // Effect to auto-calculate actual amount based on selection
    useEffect(() => {
        if (formData.fdOption === 'interest') {
            setActualAmount(parseFloat(formData.fdInterest || '0'));
        } else {
            setActualAmount(parseFloat(formData.maturityAmount || '0'));
        }
    }, [formData.fdOption, formData.fdInterest, formData.maturityAmount]);


    // Auto-populate when certNo changes
    useEffect(() => {
        if (formData.certNo && memberFDs.length > 0) {
            const fd = memberFDs.find(f => f.certNo === formData.certNo);
            if (fd) {
                setFormData(prev => ({
                    ...prev,
                    fdCertNo: fd.certNo,
                    depositDate: fd.depositDate ? dayjs(fd.depositDate).format('DD-MMM-YYYY') : '',
                    rate: fd.rate,
                    depositUnit: fd.depositUnit,
                    depPer: fd.depPer,
                    maturityDate: fd.maturityDate ? dayjs(fd.maturityDate).format('DD-MMM-YYYY') : '',
                    fdInterest: fd.interest || '0',
                    lastIntPaidDate: fd.lastPayDate ? dayjs(fd.lastPayDate).format('DD-MMM-YYYY') : '',
                    fdAmount: fd.amount,
                    interestPaid: fd.interestPaid || '0',
                    intPaymentMode: fd.intPaymentMode,
                    maturityAmount: fd.maturityAmount
                }));
            }
        }
    }, [formData.certNo, memberFDs]);

    const handleSave = useCallback(async () => {
        if (!formData.memberNo || !formData.certNo) {
            message.error('Please select Member and Certificate');
            return;
        }

        try {
            const payload = {
                ...formData,
                totalAmount: actualAmount,
                transDate: new Date()
            };

            let res;
            if (formData.fdOption === 'interest') {
                res = await apiService.createInterestVoucher(payload);
            } else {
                res = await apiService.closeFixedDeposit(payload);
            }

            if (res.success) {
                message.success('Transaction committed successfully');
                handleReset();
            } else {
                message.error('Transaction failed');
            }
        } catch (error) {
            console.error(error);
            message.error('Error saving transaction');
        }
    }, [formData, actualAmount]);

    const handleReset = useCallback(() => {
        setFormData({
            voucherNo: '',
            fdOption: 'interest',
            memberNo: '',
            certNo: '',
            officeNo: '',
            fdCertNo: '',
            depositDate: '',
            rate: '',
            depositUnit: '',
            depPer: '',
            maturityDate: '',
            fdInterest: '',
            lastIntPaidDate: '',
            fdAmount: '',
            interestPaid: '',
            intPaymentMode: '',
            maturityAmount: '',
            paymentMode: 'cash',
            chequeDate: dayjs(),
            chequeNo: '',
            bankName: '',
            narration: ''
        });
        setMemberFDs([]);
        setActualAmount(0);
    }, []);

    const handleExit = useCallback(() => {
        if (window.electron?.ipcRenderer) {
            window.electron.ipcRenderer.send('close-window');
        } else {
            console.warn('Exit not available in web mode');
        }
    }, []);

    return {
        formData,
        actualAmount,
        bankBalance,
        data,
        updateField,
        handleSave,
        handleReset,
        handleExit,
        showLookupModal,
        setShowLookupModal,
        fetchMemberFDs,
        loading
    };
};
