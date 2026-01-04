// hook/usePassTransactions.ts

import { useState, useCallback, useEffect } from 'react';
import {
    TransactionEntry,
    PassTransactionsHookReturn
} from '../interface/PassTransactionsInterfaces';

export const usePassTransactions = (): PassTransactionsHookReturn => {
    const [transactionData, setTransactionData] = useState<TransactionEntry[]>([]);
    const [isLoading, setIsLoading] = useState(false);

    const fetchPendingVouchers = useCallback(async () => {
        setIsLoading(true);
        try {
            const response = await fetch('http://localhost:3001/api/v1/members/vouchers/pending');
            if (response.ok) {
                const result = await response.json();
                // If the backend wraps it in { data: [...] }
                const data = result.data || result;
                setTransactionData(data.map((item: any, index: number) => ({
                    ...item,
                    key: item.voucherNo || index.toString()
                })));
            }
        } catch (error) {
            console.error('Error fetching pending vouchers:', error);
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
        if (!window.confirm(`Are you sure you want to PASS voucher ${voucherNo}? This action is irreversible.`)) {
            return;
        }

        try {
            const response = await fetch(`http://localhost:3001/api/v1/members/vouchers/pass/${voucherNo}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ postedBy: 'admin' })
            });

            if (response.ok) {
                alert(`✅ Voucher ${voucherNo} passed and posted successfully!`);
                fetchPendingVouchers();
            } else {
                const error = await response.text();
                alert(`❌ Failed to pass voucher: ${error}`);
            }
        } catch (error: any) {
            alert(`❌ Error: ${error.message}`);
        }
    };

    const handleExport = useCallback(() => {
        console.log('Exporting transactions...');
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
