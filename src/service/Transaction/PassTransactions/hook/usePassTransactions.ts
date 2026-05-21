// hook/usePassTransactions.ts

import { useState, useCallback, useEffect } from 'react';
import { message, Modal } from 'antd';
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

    const handlePass = (voucherNo: string) => {
        Modal.confirm({
            title: 'Pass Voucher',
            content: `Are you sure you want to PASS voucher ${voucherNo}? This will permanently post the transaction to the ledger.`,
            okText: 'Pass',
            okType: 'primary',
            onOk: async () => {
                try {
                    const response = await apiService.passTransaction(voucherNo);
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
            }
        });
    };

    const handleDelete = (voucherNo: string) => {
        Modal.confirm({
            title: 'Delete Voucher',
            content: `Are you sure you want to DELETE voucher ${voucherNo}? This will permanently remove the voucher and all its entries.`,
            okText: 'Delete',
            okType: 'danger',
            onOk: async () => {
                try {
                    const response = await apiService.deleteVoucher(voucherNo);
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
            }
        });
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
