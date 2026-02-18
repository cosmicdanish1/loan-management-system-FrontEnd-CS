// hook/usePassTransactions.ts

import { useState, useCallback, useEffect } from 'react';
import { message } from 'antd';
import {
    TransactionEntry,
    PassTransactionsHookReturn
} from '../interface/PassTransactionsInterfaces';
import { apiService } from '../../../../services/api';

export const usePassTransactions = (): PassTransactionsHookReturn => {
    const [transactionData, setTransactionData] = useState<TransactionEntry[]>([]);
    const [isLoading, setIsLoading] = useState(false);

    const fetchPendingVouchers = useCallback(async () => {
        setIsLoading(true);
        try {
            const response = await apiService.getPendingVouchers();
            if (response.success && response.data) {
                setTransactionData(response.data.map((item: any, index: number) => ({
                    ...item,
                    key: item.voucherNo || index.toString()
                })));
            }
        } catch (error) {
            console.error('Error fetching pending vouchers:', error);
            message.error('Failed to load pending vouchers');
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchPendingVouchers();
    }, [fetchPendingVouchers]);

    const handleRefresh = useCallback(() => {
        fetchPendingVouchers();
    }, [fetchPendingVouchers]);

    const handlePass = async (voucherNo: string) => {
        console.log('[PassTransaction] handlePass called for voucher:', voucherNo);

        const confirmed = window.confirm(
            `Are you sure you want to PASS voucher ${voucherNo}?\n\nThis action will permanently post the transaction to the ledger and activate the loan.`
        );

        if (!confirmed) return;

        try {
            const response = await apiService.passTransaction(voucherNo);
            console.log('[PassTransaction] Response:', response);
            if (response.success) {
                message.success(`Voucher ${voucherNo} passed and posted successfully!`);
                fetchPendingVouchers();
            } else {
                message.error(response.error || response.message || `Failed to pass voucher: ${voucherNo}`);
            }
        } catch (error: any) {
            console.error('[PassTransaction] Error:', error);
            message.error(`Error: ${error.message}`);
        }
    };

    const handleDelete = async (voucherNo: string) => {
        console.log('[PassTransaction] handleDelete called for voucher:', voucherNo);

        const confirmed = window.confirm(
            `Are you sure you want to DELETE/REJECT voucher ${voucherNo}?\n\nThis action will remove the voucher and all its entries permanently.`
        );

        if (!confirmed) return;

        try {
            const response = await apiService.deleteVoucher(voucherNo);
            console.log('[PassTransaction] Delete Response:', response);
            if (response.success) {
                message.success(`Voucher ${voucherNo} deleted successfully!`);
                fetchPendingVouchers();
            } else {
                message.error(response.error || response.message || `Failed to delete voucher: ${voucherNo}`);
            }
        } catch (error: any) {
            console.error('[PassTransaction] Delete Error:', error);
            message.error(`Error: ${error.message}`);
        }
    };

    const handleExport = useCallback(() => {
        message.info('Export functionality coming soon');
    }, []);

    const handleExit = useCallback(() => {
        if ((window as any).electron?.ipcRenderer) {
            (window as any).electron.ipcRenderer.send('close-window');
        }
    }, []);

    return {
        transactionData,
        isLoading,
        handleRefresh,
        handlePass,
        handleDelete,
        handleExport,
        handleExit,
    };
};
