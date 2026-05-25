import { useState, useCallback } from 'react';
import dayjs from 'dayjs';
import apiService from '../../../../../services/api';
import {
    FixedDepositData,
    FixedDepositHookReturn,
    NomineeEntry
} from '../interface/FixedDepositReceiptInterfaces';

const showDialog = async (
    type: 'info' | 'warning' | 'error',
    title: string,
    msg: string,
    detail: string,
) => {
    if ((window as any).electronAPI?.showMessageBox) {
        await (window as any).electronAPI.showMessageBox({
            type, title, message: msg, detail, buttons: ['OK'], defaultId: 0,
        });
    } else {
        alert(`[${type.toUpperCase()}] ${msg}\n\n${detail}`);
    }
};

const emptyForm = (): FixedDepositData => ({
    memberNo: '',
    referenceMemberNo: '',
    prefix: '',
    firstName: '',
    middleName: '',
    lastName: '',
    fdHeadName: '',
    fdHeadCode: 'A003',  // BUG FIX: separate code field — fdHeadName is display-only
    isModify: false,
    isAdjustment: false,
    isRenewal: false,
    certificateNo: '',
    rate: '',
    depositPeriod: '',
    intCalculationMethod: '',
    depositAmount: '',
    maturityAmount: '',
    depositDate: dayjs(),
    depositUnit: 'Months',
    maturityDate: dayjs().add(12, 'month'),
    modeOfPayment: '',
    intAmount: '',
    paymentMode: 'cash',
    chequeDate: dayjs(),
    chequeNo: '',
    bankName: '',
    customerBankName: ''
});

export const useFixedDepositReceipt = (): FixedDepositHookReturn => {
    const [formData, setFormData] = useState<FixedDepositData>(emptyForm());
    // BUG FIX: nomineeData must be in React state — static const never reflects UI updates
    const [nomineeData, setNomineeData] = useState<NomineeEntry[]>([]);
    const [bankBalance] = useState(0);
    const [isLoading, setIsLoading] = useState(false);
    const [showLookupModal, setShowLookupModal] = useState(false);

    const updateField = useCallback((field: keyof FixedDepositData, value: any) => {
        setFormData(prev => ({
            ...prev,
            [field]: value
        }));
    }, []);

    const handleSave = useCallback(async () => {
        // BUG FIX: expanded validation — rate and depositPeriod are critical for FD creation
        if (!formData.memberNo) {
            await showDialog('warning', 'Input Validation Error', 'Member Required', 'Please select a member before saving.');
            return null;
        }
        if (!formData.depositAmount || parseFloat(formData.depositAmount) <= 0) {
            await showDialog('warning', 'Input Validation Error', 'Invalid Deposit Amount', 'Please enter a valid deposit amount greater than zero.');
            return null;
        }
        if (!formData.rate || parseFloat(formData.rate) <= 0) {
            await showDialog('warning', 'Input Validation Error', 'Interest Rate Required', 'Please enter a valid interest rate greater than zero.');
            return null;
        }
        if (!formData.depositPeriod || parseInt(formData.depositPeriod) <= 0) {
            await showDialog('warning', 'Input Validation Error', 'Deposit Period Required', 'Please enter a valid deposit period greater than zero.');
            return null;
        }
        if (!formData.depositDate) {
            await showDialog('warning', 'Input Validation Error', 'Deposit Date Required', 'Please select a deposit date.');
            return null;
        }

        setIsLoading(true);
        try {
            const nominee = nomineeData.length > 0 ? nomineeData[0] : null;
            const payload = {
                memberNo: parseInt(formData.memberNo),
                prefix: formData.prefix,
                firstName: formData.firstName,
                middleName: formData.middleName,
                lastName: formData.lastName,
                certificateNo: formData.certificateNo,
                rate: parseFloat(formData.rate) || 0,
                depositPeriod: parseFloat(formData.depositPeriod) || 12,
                depositUnit: formData.depositUnit === 'Years' ? 2 : 1,
                depositAmount: parseFloat(formData.depositAmount) || 0,
                maturityAmount: parseFloat(formData.maturityAmount) || 0,
                depositDate: formData.depositDate ? dayjs(formData.depositDate).format('YYYY-MM-DD') : dayjs().format('YYYY-MM-DD'),
                maturityDate: formData.maturityDate ? dayjs(formData.maturityDate).format('YYYY-MM-DD') : dayjs().add(12, 'month').format('YYYY-MM-DD'),
                modeOfPayment: parseInt(formData.modeOfPayment) || 1,
                intAmount: parseFloat(formData.intAmount) || 0,
                paymentMode: formData.paymentMode,
                chequeNo: formData.chequeNo,
                bankName: formData.bankName,
                // BUG FIX: use fdHeadCode (actual code field), NOT fdHeadName (display label)
                headCode: formData.fdHeadCode || 'A003',
                intCalMethod: formData.intCalculationMethod === 'compound' ? 2 : 1,
                nomineeName: nominee?.name || '',
                nomineeAge: nominee?.age?.toString() || '',
                nomineeAddress: nominee?.address || '',
                nomineeRelation: nominee?.relation || '',
            };

            const response = await apiService.createFixedDeposit(payload);
            if (response.success) {
                const result = response.data;
                const accNo = result?.accountNumber || '—';
                const vchr = result?.voucherNo || '—';
                await showDialog(
                    'info',
                    'electron-react-ts',
                    'Fixed Deposit Created Successfully!',
                    `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n` +
                    `ACCOUNT NO    : ${accNo}\n` +
                    `CERTIFICATE   : ${formData.certificateNo || accNo}\n` +
                    `MEMBER NO     : ${formData.memberNo} - ${formData.firstName} ${formData.lastName}\n` +
                    `DEPOSIT AMT   : ₹${parseFloat(formData.depositAmount).toLocaleString('en-IN')}\n` +
                    `INTEREST RATE : ${formData.rate}%\n` +
                    `PERIOD        : ${formData.depositPeriod} ${formData.depositUnit}\n` +
                    `MATURITY DATE : ${formData.maturityDate ? dayjs(formData.maturityDate).format('DD-MMM-YYYY') : '—'}\n` +
                    `VOUCHER NO    : ${vchr}\n` +
                    `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n` +
                    `✓ Saved to fdmaster\n` +
                    `✓ Ledger entries posted`,
                );
                return {
                    certificateNo: formData.certificateNo || String(accNo),
                    memberNo: formData.memberNo,
                    amount: parseFloat(formData.depositAmount) || 0
                };
            } else {
                // BUG FIX: was response.error — apiService returns response.message, not response.error
                await showDialog('error', 'FD Creation Error', 'Failed to Create Fixed Deposit', response.message || 'An unexpected error occurred. Please try again.');
                return null;
            }
        } catch (error: any) {
            await showDialog('error', 'System Connection Error', 'Unable to Connect to Server', `Technical details: ${error.message}`);
            return null;
        } finally {
            setIsLoading(false);
        }
    }, [formData, nomineeData]);

    const handlePrint = useCallback(() => {
        window.print();
    }, []);

    const handleReset = useCallback(() => {
        setFormData(emptyForm());
        setNomineeData([]);
    }, []);

    const handleExit = useCallback(() => {
        if (window.electron?.ipcRenderer) {
            window.electron.ipcRenderer.send('close-window');
        }
    }, []);

    return {
        formData,
        nomineeData,
        bankBalance,
        isLoading,
        showLookupModal,
        setShowLookupModal,
        updateField,
        handleSave,
        handlePrint,
        handleReset,
        handleExit,
    };
};
