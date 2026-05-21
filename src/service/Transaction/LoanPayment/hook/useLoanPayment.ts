// hook/useLoanPayment.ts

import { useState, useCallback, useEffect } from 'react';
import dayjs from 'dayjs';
import { message, Modal } from 'antd';
import {
    LoanPaymentData,
    ModalData,
    LoanPaymentHookReturn,
    LoanCase,
    PaymentEntry
} from '../interface/LoanPaymentInterfaces';
import { API_ROUTES, API_BASE_URL } from '../../../../services/apiVersionConfig';

export const useLoanPayment = (): LoanPaymentHookReturn => {
    const [formData, setFormData] = useState<LoanPaymentData>({
        loanCaseNo: '',
        memberNo: '',
        memberName: '',
        sanctionAmount: '',
        officeNo: '',
        subDivision: '',
        hCode: '',
        hName: '',
        paymentMode: 'cash',
        chequeDate: dayjs(),
        chequeNo: '',
        bankName: '',
        narration: '',
        sanctionLoanAmount: '',
        noOfInstallments: ''
    });

    const [modalData, setModalData] = useState<ModalData>({
        isOpen: false,
        loanCaseNo: '',
        loanType: '',
        memberNo: '',
        memberName: '',
        officeNo: '',
        subDivision: '',
        appliedAmount: '',
        applicationDate: '',
        basicPay: '',
        currentBalance: '0',
        shareAmount: '',
        purpose: '',
        formNumber: '0',
        surety1Gr: '',
        surety1Name: '',
        surety1Office: '',
        surety1Division: '',
        surety1LoanBalance: '0',
        surety2Gr: '',
        surety2Name: '',
        surety2Office: '',
        surety2Division: '',
        surety2LoanBalance: '0',
        sanctionedAmount: '',
        sanctionDate: '',
        noOfInstallments: '',
        rate: '',
        penalRate: '',
        installmentAmount: '',
        intAmount: ''
    });

    const [loanCases, setLoanCases] = useState<LoanCase[]>([]);
    const [isLoadingCases, setIsLoadingCases] = useState(false);
    const [actualAmount, setActualAmount] = useState(0);
    const [bankBalance] = useState(0);
    const [totalReceipt, setTotalReceipt] = useState(0);
    const [totalPayment, setTotalPayment] = useState(0);
    const [voucherEntries, setVoucherEntries] = useState<PaymentEntry[]>([]);
    const [headList, setHeadList] = useState<{ code: string; name: string }[]>([]);

    // Calculate totals whenever voucherEntries or Sanction Amount changes
    useEffect(() => {
        const sanctionAmt = parseFloat(formData.sanctionLoanAmount) || 0;

        let receipts = 0;
        let payments = 0;

        voucherEntries.forEach(entry => {
            if (entry.rp === 'Receipt') {
                receipts += entry.amount || 0;
            } else if (entry.rp === 'Payment') {
                payments += entry.amount || 0;
            }
        });

        setTotalReceipt(receipts);
        setActualAmount(sanctionAmt - receipts);
        setTotalPayment(payments);
    }, [voucherEntries, formData.sanctionLoanAmount]);

    // Fetch pending loans and head list on mount
    useEffect(() => {
        fetchPendingLoans();
        fetchHeadList();
    }, []);

    const fetchHeadList = async () => {
        try {
            const endpoint = API_ROUTES.reports.heads();
            const token = localStorage.getItem('accessToken');
            const response = await fetch(`${API_BASE_URL}${endpoint}`, {
                headers: token ? { Authorization: `Bearer ${token}` } : {}
            });
            if (response.ok) {
                const result = await response.json();
                const heads = Array.isArray(result) ? result : (result.data || []);
                setHeadList(Array.isArray(heads) ? heads : []);
            } else {
                setHeadList([]);
            }
        } catch (error) {
            console.error('Error fetching head list:', error);
            setHeadList([]);
        }
    };

    const addVoucherEntry = useCallback(() => {
        setVoucherEntries(prev => {
            const nextSrNo = (prev.length + 1).toString();
            const newEntry: PaymentEntry = {
                key: Date.now().toString(),
                srNo: nextSrNo,
                code: '',
                name: '',
                rp: 'Receipt',
                amount: 0
            };
            return [...prev, newEntry];
        });
    }, []);

    const updateVoucherEntry = useCallback((index: number, field: keyof PaymentEntry, value: any) => {
        setVoucherEntries(prev => {
            const newEntries: PaymentEntry[] = [...prev];
            const entry: PaymentEntry = { ...newEntries[index] } as PaymentEntry;

            if (field === 'code') {
                entry.code = value;
                // Auto-fill name
                const head = headList.find(h => h.code === value);
                if (head) {
                    entry.name = head.name;
                }
            } else if (field === 'amount') {
                entry.amount = parseFloat(value) || 0;
            } else {
                (entry as any)[field] = value;
            }

            const updatedEntries = [...newEntries];
            updatedEntries[index] = entry;
            return updatedEntries;
        });
    }, [headList]);

    const removeVoucherEntry = useCallback((index: number) => {
        setVoucherEntries(prev => prev.filter((_, i) => i !== index));
    }, []);

    const fetchPendingLoans = async () => {
        setIsLoadingCases(true);
        try {
            const endpoint = API_ROUTES.loans.sanctioned();
            const token = localStorage.getItem('accessToken');
            const response = await fetch(`${API_BASE_URL}${endpoint}`, {
                headers: token ? { Authorization: `Bearer ${token}` } : {}
            });
            if (response.ok) {
                const result = await response.json();
                const loans = Array.isArray(result) ? result : (result.data || []);
                setLoanCases(loans);
            } else {
                setLoanCases([]);
            }
        } catch (error) {
            console.error('Error fetching pending loans:', error);
            setLoanCases([]);
        } finally {
            setIsLoadingCases(false);
        }
    };

    const updateField = useCallback((field: keyof LoanPaymentData, value: any) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    }, []);

    const updateModalField = useCallback((field: keyof ModalData, value: any) => {
        setModalData(prev => ({ ...prev, [field]: value }));
    }, []);

    const handleLoanCaseChange = async (caseNo: string) => {
        updateField('loanCaseNo', caseNo);

        if (!caseNo) {
            handleReset();
            return;
        }

        try {
            const endpoint = API_ROUTES.loans.caseDetails(caseNo);
            const token = localStorage.getItem('accessToken');
            const response = await fetch(`${API_BASE_URL}${endpoint}`, {
                headers: token ? { Authorization: `Bearer ${token}` } : {}
            });
            if (response.ok) {
                const result = await response.json();
                const loanData = result.data; // Unwrap data

                if (!loanData) return;

                const sancAmt = loanData.sanctionedAmount || loanData.appliedAmount || '0';

                // Update form data
                setFormData(prev => ({
                    ...prev,
                    memberNo: loanData.memberNo,
                    memberName: loanData.memberName,
                    sanctionAmount: loanData.appliedAmount,
                    sanctionLoanAmount: sancAmt,
                    noOfInstallments: loanData.noOfInstallments,
                    officeNo: loanData.officeName || loanData.officeNo, // Use name for display
                    subDivision: loanData.subDivision,
                    hCode: loanData.hCode,
                    hName: loanData.hName,
                }));

                // Update modal data
                setModalData(prev => ({
                    ...prev,
                    loanCaseNo: loanData.loanCaseNo,
                    loanType: loanData.loanType,
                    memberNo: loanData.memberNo,
                    memberName: loanData.memberName,
                    officeNo: loanData.officeNo,
                    subDivision: loanData.subDivision,
                    appliedAmount: loanData.appliedAmount,
                    applicationDate: loanData.applicationDate,
                    basicPay: loanData.basicPay,
                    currentBalance: loanData.currentBalance,
                    shareAmount: loanData.shareAmount,
                    purpose: loanData.purpose,
                    formNumber: loanData.formNumber,
                    rate: loanData.rate,
                    penalRate: loanData.penalRate,
                    noOfInstallments: loanData.noOfInstallments,
                    installmentAmount: loanData.installmentAmount,
                    sanctionedAmount: sancAmt,
                    sanctionDate: loanData.sanctionDate || '',
                    surety1Gr: loanData.surety1Gr || '0',
                    surety1Name: loanData.surety1Name || '',
                    surety1Office: loanData.surety1Office || '',
                    surety1LoanBalance: loanData.surety1LoanBalance || '0',
                    surety2Gr: loanData.surety2Gr || '0',
                    surety2Name: loanData.surety2Name || '',
                    surety2Office: loanData.surety2Office || '',
                    surety2LoanBalance: loanData.surety2LoanBalance || '0',
                }));

                // Populate Voucher Entries
                const amount = parseFloat(sancAmt);
                const newEntries: PaymentEntry[] = [
                    {
                        key: '1',
                        srNo: '1',
                        code: loanData.hCode || 'A1047',
                        name: loanData.hName || 'LOAN ACCOUNT',
                        rp: 'Payment',
                        amount: amount
                    }
                ];
                setVoucherEntries(newEntries);
            }
        } catch (error) {
            console.error('Error fetching loan case details:', error);
        }
    };

    const openSanctionWindow = useCallback(() => {
        if ((window as any).electronAPI) {
            (window as any).electronAPI.send('open-window', {
                route: '/loan-sanction'
            });

            if ((window as any).electronAPI.on) {
                (window as any).electronAPI.on('loan-sanctioned', (data: any) => {
                    if (data.loanCaseNo === formData.loanCaseNo) {
                        updateField('sanctionLoanAmount', data.sanctionedAmount);
                        message.success(`Loan Case ${data.loanCaseNo} sanctioned successfully!`);
                        fetchPendingLoans();
                    }
                });
            }
        } else {
            setModalData(prev => ({ ...prev, isOpen: true }));
        }
    }, [formData.loanCaseNo]);

    const closeModal = useCallback(() => {
        setModalData(prev => ({ ...prev, isOpen: false }));
    }, []);

    const handleModalSave = async () => {
        try {
            const sanctionData = {
                sanctionedAmount: modalData.sanctionedAmount,
                sanctionDate: modalData.sanctionDate,
                noOfInstallments: parseInt(modalData.noOfInstallments) || 0,
                rate: parseFloat(modalData.rate) || 0,
                penalRate: parseFloat(modalData.penalRate) || 0,
                installmentAmount: parseFloat(modalData.installmentAmount) || 0
            };

            const endpoint = API_ROUTES.loans.sanction(modalData.loanCaseNo);
            const token = localStorage.getItem('accessToken');
            const response = await fetch(`${API_BASE_URL}${endpoint}`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    ...(token ? { Authorization: `Bearer ${token}` } : {})
                },
                body: JSON.stringify(sanctionData)
            });

            if (response.ok) {
                updateField('sanctionLoanAmount', modalData.sanctionedAmount);
                updateField('noOfInstallments', modalData.noOfInstallments);
                message.success('Loan sanctioned successfully!');
                closeModal();
                fetchPendingLoans();
            } else {
                throw new Error('Failed to save sanction');
            }
        } catch (error) {
            console.error('Error saving sanction:', error);
            message.error('Failed to save sanction. Please try again.');
        }
    };

    const handleSave = async () => {
        try {
            if (!formData.loanCaseNo) {
                message.warning('Please select a loan case');
                return;
            }

            if (!formData.sanctionLoanAmount || parseFloat(formData.sanctionLoanAmount) <= 0) {
                message.warning('Please sanction the loan first');
                return;
            }

            const voucherData = {
                loanCaseNo: formData.loanCaseNo,
                paymentMode: formData.paymentMode.toUpperCase(),
                actualAmount: actualAmount || parseFloat(formData.sanctionLoanAmount),
                bankName: formData.bankName,
                chequeNo: formData.chequeNo,
                chequeDate: formData.chequeDate ? formData.chequeDate.format('YYYY-MM-DD') : null,
                narration: formData.narration || `Loan disbursement for case ${formData.loanCaseNo}`,
                breakdown: voucherEntries, // Added breakdown
                createdBy: 'admin'
            };

            const endpoint = API_ROUTES.transactions.generateLoanVoucher();
            const token = localStorage.getItem('accessToken');
            const response = await fetch(`${API_BASE_URL}${endpoint}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    ...(token ? { Authorization: `Bearer ${token}` } : {})
                },
                body: JSON.stringify(voucherData)
            });

            if (!response.ok) {
                const errorText = await response.text();
                throw new Error(`Failed to generate voucher: ${response.status} - ${errorText}`);
            }

            const result = await response.json();
            const vNo = result.voucherNo || result.data?.voucherNo;

            message.success(`Voucher ${vNo} generated. Proceed to 'Pass Transactions' to post.`);

            fetchPendingLoans();
            handleReset(true);

        } catch (error: any) {
            console.error('Error saving voucher:', error);
            message.error(`Failed to generate voucher: ${error.message}`);
        }
    };

    const handleReset = useCallback((skipConfirm = false) => {
        const doReset = () => {
            setFormData({
                loanCaseNo: '',
                memberNo: '',
                memberName: '',
                sanctionAmount: '',
                officeNo: '',
                subDivision: '',
                hCode: '',
                hName: '',
                paymentMode: 'cash',
                chequeDate: dayjs(),
                chequeNo: '',
                bankName: '',
                narration: '',
                sanctionLoanAmount: '',
                noOfInstallments: ''
            });
            setVoucherEntries([]);
        };
        if (skipConfirm) {
            doReset();
        } else {
            Modal.confirm({
                title: 'Reset Form?',
                content: 'This will clear all current inputs.',
                onOk: doReset
            });
        }
    }, []);

    const handleExit = useCallback(() => {
        if ((window as any).electron?.ipcRenderer) {
            (window as any).electron.ipcRenderer.send('close-window');
        }
    }, []);

    return {
        formData,
        modalData,
        loanCases,
        isLoadingCases,
        actualAmount,
        bankBalance,
        totalReceipt,
        totalPayment,
        data: voucherEntries,
        updateField,
        updateModalField,
        headList,
        addVoucherEntry,
        updateVoucherEntry,
        removeVoucherEntry,
        handleLoanCaseChange,
        openSanctionWindow,
        closeModal,
        handleModalSave,
        handleSave,
        handleReset,
        handleExit,
    };
};
