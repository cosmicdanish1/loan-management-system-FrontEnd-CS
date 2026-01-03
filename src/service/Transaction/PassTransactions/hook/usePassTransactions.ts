// hook/usePassTransactions.ts

import { useState, useCallback } from 'react';
import {
    TransactionEntry,
    PassTransactionsHookReturn
} from '../interface/PassTransactionsInterfaces';

export const usePassTransactions = (): PassTransactionsHookReturn => {
    const [transactionData, setTransactionData] = useState<TransactionEntry[]>([]);

    const handleRefresh = useCallback(() => {
        // Placeholder for refresh logic (e.g., fetch API)
        console.log('Refreshing transactions...');
    }, []);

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
        handleRefresh,
        handleExport,
        handleExit,
    };
};
