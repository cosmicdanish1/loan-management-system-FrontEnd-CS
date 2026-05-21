// hook/useCompulsoryDeposit.ts

import { useState, useCallback, useEffect } from 'react';
import { message, Modal } from 'antd';
import {
    DepositTransaction,
    CompulsoryDepositHookReturn,
    CDMember,
    IncomeHead
} from '../interface/CompulsoryDepositInterfaces';
import { apiService } from '../../../../services/api';

export const useCompulsoryDeposit = (): CompulsoryDepositHookReturn => {
    const [formData, setFormData] = useState<DepositTransaction>({
        amount: '',
        incomeHead: '',
        narration: 'Interest Posting',
    });
    const [members, setMembers] = useState<CDMember[]>([]);
    const [incomeHeads, setIncomeHeads] = useState<IncomeHead[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [isPosting, setIsPosting] = useState(false);

    const fetchData = useCallback(async () => {
        setIsLoading(true);
        try {
            const [memberRes, headRes] = await Promise.all([
                apiService.getCDMembers(),
                apiService.getCDIncomeHeads()
            ]);

            if (memberRes.success) {
                setMembers((memberRes.data || []).map(m => ({ ...m, postAmount: '' })));
            }
            if (headRes.success) {
                setIncomeHeads(headRes.data || []);
            }
        } catch (error) {
            console.error('Error fetching CD data', error);
            message.error('Failed to load members or income heads');
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const updateField = useCallback((field: keyof DepositTransaction, value: string) => {
        setFormData(prev => ({
            ...prev,
            [field]: value
        }));
    }, []);

    const updateMemberAmount = useCallback((memberNo: number, amount: string) => {
        setMembers(prev => prev.map(m =>
            m.memberNo === memberNo ? { ...m, postAmount: amount } : m
        ));
    }, []);

    const distributeEqually = useCallback(() => {
        const total = parseFloat(formData.amount);
        if (isNaN(total) || total <= 0) {
            message.warning('Please enter a valid total amount first');
            return;
        }

        if (members.length === 0) return;

        const perMember = (total / members.length).toFixed(2);
        setMembers(prev => prev.map(m => ({ ...m, postAmount: perMember })));
        message.success(`Distributed ₹${total} equally among ${members.length} members`);
    }, [formData.amount, members.length]);

    const handleSave = async () => {
        if (!formData.incomeHead) {
            message.error('Please select an Income Head');
            return;
        }

        const validDistributions = members
            .filter(m => parseFloat(m.postAmount as string) > 0)
            .map(m => ({
                memberNo: m.memberNo,
                memberName: m.memberName,
                currentBalance: m.currentBalance,
                postAmount: parseFloat(m.postAmount as string)
            }));

        if (validDistributions.length === 0) {
            message.error('No valid credit amounts found in members list');
            return;
        }

        const totalDistributed = validDistributions.reduce((sum, d) => sum + d.postAmount, 0);

        Modal.confirm({
            title: 'Confirm Bulk CD Posting',
            content: `You are about to post ₹${totalDistributed.toLocaleString()} to ${validDistributions.length} members. Debit Head: ${formData.incomeHead}. Proceed?`,
            onOk: async () => {
                setIsPosting(true);
                try {
                    const response = await apiService.postCDTransaction({
                        incomeHeadCode: formData.incomeHead,
                        totalAmount: totalDistributed,
                        distributions: validDistributions,
                        narration: formData.narration
                    });

                    if (response.success) {
                        message.success(response.message || 'CD Transaction posted successfully!');
                        fetchData(); // Refresh list
                        setFormData(prev => ({ ...prev, amount: '' }));
                    } else {
                        message.error(response.message || 'Posting failed');
                    }
                } catch (error: any) {
                    message.error(error.message || 'An error occurred during posting');
                } finally {
                    setIsPosting(false);
                }
            }
        });
    };

    const handleReset = useCallback(() => {
        Modal.confirm({
            title: 'Reset Form?',
            content: 'This will clear all current inputs and distributions.',
            onOk: () => {
                setFormData({
                    amount: '',
                    incomeHead: '',
                    narration: 'Interest Posting',
                });
                setMembers(prev => prev.map(m => ({ ...m, postAmount: '' })));
            }
        });
    }, []);

    const handleExit = useCallback(() => {
        if ((window as any).electron?.ipcRenderer) {
            (window as any).electron.ipcRenderer.send('close-window');
        }
    }, []);

    return {
        formData,
        members,
        incomeHeads,
        isLoading,
        isPosting,
        updateField,
        updateMemberAmount,
        handleSave,
        handleReset,
        handleExit,
        distributeEqually
    };
};
