// hook/useLoanPayment.ts

import { useState, useCallback, useEffect } from 'react';
import dayjs from 'dayjs';
import { message } from 'antd';
import {
    LoanPaymentData,
    ModalData,
    LoanPaymentHookReturn,
    LoanCase,
    PaymentEntry
} from '../interface/LoanPaymentInterfaces';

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
        chequeDate: dayjs('2015-04-01'),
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
    const [actualAmount] = useState(0);
    const [bankBalance] = useState(0);
    const [totalReceipt] = useState(0);
    const [totalPayment] = useState(0);
    const data: PaymentEntry[] = []; // Placeholder for payment entries if needed

    // Fetch pending loans on mount
    useEffect(() => {
        fetchPendingLoans();
    }, []);

    const fetchPendingLoans = async () => {
        setIsLoadingCases(true);
        try {
            console.log('Fetching pending loans...');
            const response = await fetch('http://localhost:3001/api/v1/members/loans/pending');
            if (response.ok) {
                const result = await response.json();
                const loans = Array.isArray(result) ? result : (result.data || []);
                setLoanCases(loans);
            } else {
                console.error('Failed to fetch pending loans');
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

        if (!caseNo) return;

        try {
            const response = await fetch(`http://localhost:3001/api/v1/members/loans/case/${caseNo}`);
            if (response.ok) {
                const loanData = await response.json();

                // Update form data
                setFormData(prev => ({
                    ...prev,
                    memberNo: loanData.memberNo,
                    memberName: loanData.memberName,
                    sanctionAmount: loanData.appliedAmount,
                    officeNo: loanData.officeNo,
                    subDivision: loanData.subDivision,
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
                    sanctionedAmount: loanData.sanctionedAmount || loanData.appliedAmount,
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

            } else {
                alert('Failed to load loan details');
            }
        } catch (error) {
            console.error('Error loading loan details:', error);
            alert('Error loading loan details. Please try again.');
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

            const response = await fetch(
                `http://localhost:3001/api/v1/members/loans/sanction/${modalData.loanCaseNo}`,
                {
                    method: 'PATCH',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(sanctionData)
                }
            );

            if (response.ok) {
                updateField('sanctionLoanAmount', modalData.sanctionedAmount);
                updateField('noOfInstallments', modalData.noOfInstallments);
                alert('Loan sanctioned successfully!');
                closeModal();
                fetchPendingLoans();
            } else {
                throw new Error('Failed to save sanction');
            }
        } catch (error) {
            console.error('Error saving sanction:', error);
            alert('Failed to save sanction. Please try again.');
        }
    };

    const handleSave = async () => {
        try {
            if (!formData.loanCaseNo) {
                alert('Please select a loan case');
                return;
            }

            if (!formData.sanctionLoanAmount || parseFloat(formData.sanctionLoanAmount) <= 0) {
                alert('Please sanction the loan first');
                return;
            }

            const voucherData = {
                loanCaseNo: formData.loanCaseNo,
                amount: parseFloat(formData.sanctionLoanAmount),
                paymentMode: formData.paymentMode.toUpperCase(),
                chequeNo: formData.paymentMode === 'bank' ? formData.chequeNo : null,
                bankName: formData.paymentMode === 'bank' ? formData.bankName : null,
                chequeDate: formData.paymentMode === 'bank' ? formData.chequeDate?.format('YYYY-MM-DD') : null,
                narration: formData.narration || `Loan disbursement for case ${formData.loanCaseNo}`,
                createdBy: 'admin'
            };

            const response = await fetch('http://localhost:3001/api/v1/members/vouchers/generate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(voucherData)
            });

            if (!response.ok) {
                const errorText = await response.text();
                throw new Error(`Failed to generate voucher: ${response.status} - ${errorText}`);
            }

            const result = await response.json();

            if (window.confirm(`Voucher Generated Successfully! Voucher No: ${result.voucherNo}. Print now?`)) {
                // Print Logic Placeholder
            }

            fetchPendingLoans();

        } catch (error: any) {
            console.error('Error saving voucher:', error);
            alert(`Failed to generate voucher. Error: ${error.message}`);
        }
    };

    const handleReset = useCallback(() => {
        if (window.confirm('Reset form?')) {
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
                chequeDate: dayjs('2015-04-01'),
                chequeNo: '',
                bankName: '',
                narration: '',
                sanctionLoanAmount: '',
                noOfInstallments: ''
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
        data,
        updateField,
        updateModalField,
        handleLoanCaseChange,
        openSanctionWindow,
        closeModal,
        handleModalSave,
        handleSave,
        handleReset,
        handleExit,
    };
};
