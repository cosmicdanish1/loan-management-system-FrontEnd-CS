import { useState, useCallback, useMemo, useEffect } from 'react';
import { message } from 'antd';
import dayjs from 'dayjs';
import { apiService } from '../../../../../services/api';
import { PaymentVoucherData, RowData, PaymentVoucherHookReturn } from '../interface/PaymentVoucherInterfaces';

export const usePaymentVoucher = (): PaymentVoucherHookReturn => {
    const [formData, setFormData] = useState<PaymentVoucherData>({
        voucherNo: '',
        transDate: dayjs().format('DD-MMM-YYYY'),
        paymentType: 'payment',
        memberNo: '',
        officeNo: '',
        narration: ''
    });

    const [rows, setRows] = useState<RowData[]>([]);
    const [loading, setLoading] = useState(false);
    const [pendingVouchers, setPendingVouchers] = useState<any[]>([]);

    const fetchPending = useCallback(async () => {
        try {
            const response = await apiService.getPendingVouchers();
            if (response.success && Array.isArray(response.data)) {
                setPendingVouchers(response.data);
            }
        } catch (error) {
            console.error('Failed to fetch pending vouchers:', error);
        }
    }, []);

    useEffect(() => {
        fetchPending();
    }, [fetchPending]);

    useEffect(() => {
        const handleMemberSelected = (_event: any, memberData: any) => {
            if (memberData && memberData.memberNo) {
                setFormData(prev => ({
                    ...prev,
                    memberNo: memberData.memberNo,
                    memberName: memberData.memberName || memberData.name || ''
                }));
            }
        };

        if (window.electronAPI?.ipcRenderer) {
            window.electronAPI.ipcRenderer.on('member-selected', handleMemberSelected);
        }

        return () => {
            if (window.electronAPI?.ipcRenderer) {
                window.electronAPI.ipcRenderer.removeAllListeners('member-selected');
            }
        };
    }, []);

    const fetchMemberName = useCallback(async (memberNo: string) => {
        if (!memberNo || memberNo === '0') return;
        try {
            const response = await apiService.getMember(parseInt(memberNo));
            if (response.success && response.data) {
                const member = response.data;
                const fullName = `${member.firstName || ''} ${member.middleName || ''} ${member.lastName || ''}`.trim();
                setFormData(prev => ({
                    ...prev,
                    memberName: fullName || member.name || member.memberName,
                    officeNo: member.divisionRo || prev.officeNo
                }));
            }
        } catch (error) {
            console.error('Failed to fetch member details:', error);
        }
    }, []);

    const totalAmount = useMemo(() => {
        return rows.reduce((acc, row) => acc + Number(row.amount || 0), 0);
    }, [rows]);

    const updateFormData = useCallback((field: keyof PaymentVoucherData, value: any) => {
        setFormData(prev => {
            const newData = { ...prev, [field]: value };

            // If selecting a voucher from pre-fetched list
            if (field === 'voucherNo' && value) {
                const selected = pendingVouchers.find(v => v.voucherNo === value);
                if (selected) {
                    return {
                        ...newData,
                        memberNo: selected.memberNo?.toString() || '',
                        memberName: selected.memberName || '',
                        narration: selected.narration || '',
                        officeNo: selected.officeNo?.toString() || prev.officeNo
                    };
                }
            }
            if (field === 'memberNo' && value && value.length >= 1) {
                fetchMemberName(value);
            }

            return newData;
        });

        // If voucher selected, update rows as well
        if (field === 'voucherNo' && value) {
            const selected = pendingVouchers.find(v => v.voucherNo === value);
            if (selected && selected.breakdown) {
                setRows(selected.breakdown.map((b: any) => ({
                    id: Math.random().toString(36).substr(2, 9),
                    code: b.code || '',
                    name: b.name || '',
                    amount: b.amount?.toString() || '0',
                    rdSrNo: b.rdSrNo || b.rdNo || ''
                })));
            }
        }
    }, [pendingVouchers, fetchMemberName]);

    const addRow = useCallback(() => {
        setRows(prev => [
            ...prev,
            { id: Math.random().toString(36).substr(2, 9), code: '', name: '', amount: '0', rdSrNo: '' }
        ]);
    }, []);

    const updateRow = useCallback((id: string, field: keyof RowData, value: string) => {
        setRows(prev => prev.map(row => (row.id === id ? { ...row, [field]: value } : row)));
    }, []);

    const removeRow = useCallback((id: string) => {
        setRows(prev => prev.filter(row => row.id !== id));
    }, []);

    const handleClear = useCallback(() => {
        setFormData({
            voucherNo: '',
            transDate: dayjs().format('DD-MMM-YYYY'),
            paymentType: 'payment',
            memberNo: '',
            officeNo: '',
            narration: ''
        });
        setRows([]);
        fetchPending();
    }, [fetchPending]);

    const handleSave = useCallback(async () => {
        if (!formData.memberNo) {
            message.error('Member ID is required for payment attribution');
            return;
        }

        if (rows.length === 0) {
            message.error('Please add at least one transaction entry row');
            return;
        }

        if (totalAmount <= 0) {
            message.error('Total voucher amount must be greater than zero');
            return;
        }

        setLoading(true);
        try {
            const voucherDto = {
                voucherType: 'PAYMENT',
                description: formData.narration || 'General Payment Voucher',
                memberId: parseInt(formData.memberNo),
                voucherDate: dayjs(formData.transDate, 'DD-MMM-YYYY').format('YYYY-MM-DD'),
                paymentMethod: 'CASH', // Default to CASH for now, can be extended
                remarks: `OFFICE_NO:${formData.officeNo}|REF_VCHR:${formData.voucherNo}`,
                transactions: rows.map(r => ({
                    description: r.name,
                    code: r.code,
                    amount: parseFloat(r.amount) || 0,
                    debitAccount: r.code,
                    creditAccount: 'CASH', // Standard credit for payments
                    rdSrNo: r.rdSrNo
                }))
            };

            const response = await apiService.createVoucher(voucherDto);

            if (response.success) {
                message.success(`Voucher committed successfully. Reference: ${response.data?.voucherNo}`);
                handleClear();
            } else {
                message.error(response.error || 'Failed to commit voucher');
            }
        } catch (error: any) {
            console.error('Voucher Save Error:', error);
            message.error('Internal operational error during commitment');
        } finally {
            setLoading(false);
        }
    }, [formData, rows, totalAmount, handleClear]);

    const handleExit = useCallback(() => {
        if (window.electronAPI?.closeWindow) {
            window.electronAPI.closeWindow();
        } else if (window.electron?.ipcRenderer) {
            window.electron.ipcRenderer.send('close-window');
        } else {
            console.warn('Close window is only available in Electron app');
        }
    }, []);

    return {
        formData,
        rows,
        totalAmount,
        updateFormData,
        addRow,
        updateRow,
        removeRow,
        handleSave,
        handleClear,
        handleExit,
        loading,
        pendingVouchers
    };
};
