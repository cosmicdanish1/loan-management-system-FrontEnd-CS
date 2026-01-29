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

    const handlePass = async (voucherNo: string) => {
        Modal.confirm({
            title: 'Confirm Pass Transaction',
            content: `Are you sure you want to PASS voucher ${voucherNo}? This action will permanently post the transaction to the ledger and activate the loan.`,
            okText: 'Pass Voucher',
            okType: 'danger',
            cancelText: 'Cancel',
            onOk: async () => {
                try {
                    const response = await apiService.passTransaction(voucherNo);
                    if (response.success) {
                        message.success(`Voucher ${voucherNo} passed and posted successfully!`);
                        fetchPendingVouchers();
                    } else {
                        message.error(response.message || `Failed to pass voucher: ${voucherNo}`);
                    }
                } catch (error: any) {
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
        handleExport,
        handleExit,
    };
};
