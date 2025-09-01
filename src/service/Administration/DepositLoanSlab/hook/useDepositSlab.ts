// hooks/useDepositSlab.ts

import { useState, useCallback, useEffect, useMemo } from 'react';
import { 
  type ISlabDetail, 
  type DepositType, 
  type IDepositSlabState,
  DepositTypeEnum,
  type IDepositTypeOption
} from '../interface/depositSlab.interface';
import type {
    DepositTypeChangeHandler,
    SlabDetailsUpdateHandler,
    SortConfig,
    FilterConfig,
    ValidationError
} from '../type/depositSlab.types';

const useDepositSlab = (
  initialDepositType: DepositType = DepositTypeEnum.FIXED,
  initialSlabDetails: ISlabDetail[] = []
) => {
  // State Management
  const [state, setState] = useState<IDepositSlabState>({
    depositType: initialDepositType,
    slabDetails: initialSlabDetails,
    isLoading: false,
    error: null
  });

  const [sortConfig, setSortConfig] = useState<SortConfig | null>(null);
  const [filterConfig, setFilterConfig] = useState<FilterConfig>({});
  const [selectedRows, setSelectedRows] = useState<number[]>([]);
  const [validationErrors, setValidationErrors] = useState<ValidationError[]>([]);

  // Deposit Type Options
  const depositTypeOptions: IDepositTypeOption[] = useMemo(() => [
    { 
      value: DepositTypeEnum.FIXED, 
      label: 'Fixed Deposit', 
      isActive: state.depositType === DepositTypeEnum.FIXED 
    },
    { 
      value: DepositTypeEnum.RECURRING, 
      label: 'Recurring Deposit', 
      isActive: state.depositType === DepositTypeEnum.RECURRING 
    },
    { 
      value: DepositTypeEnum.LOAN, 
      label: 'Loan', 
      isActive: state.depositType === DepositTypeEnum.LOAN 
    }
  ], [state.depositType]);

  // Handlers
  const handleDepositTypeChange: DepositTypeChangeHandler = useCallback((type: DepositType) => {
    setState(prev => ({
      ...prev,
      depositType: type,
      error: null
    }));
    setValidationErrors([]);
  }, []);

  const handleSlabDetailsUpdate: SlabDetailsUpdateHandler = useCallback((details: ISlabDetail[]) => {
    setState(prev => ({
      ...prev,
      slabDetails: details,
      error: null
    }));
  }, []);

  const addSlabDetail = useCallback((detail: Omit<ISlabDetail, 'srNo'>) => {
    setState(prev => {
      const newSrNo = prev.slabDetails.length + 1;
      const newDetail: ISlabDetail = {
        ...detail,
        srNo: newSrNo
      };
      return {
        ...prev,
        slabDetails: [...prev.slabDetails, newDetail]
      };
    });
  }, []);

  const updateSlabDetail = useCallback((srNo: number, updates: Partial<ISlabDetail>) => {
    setState(prev => ({
      ...prev,
      slabDetails: prev.slabDetails.map(detail =>
        detail.srNo === srNo ? { ...detail, ...updates } : detail
      )
    }));
  }, []);

  const deleteSlabDetail = useCallback((srNo: number) => {
    setState(prev => ({
      ...prev,
      slabDetails: prev.slabDetails
        .filter(detail => detail.srNo !== srNo)
        .map((detail, index) => ({ ...detail, srNo: index + 1 }))
    }));
  }, []);

  const clearAllSlabDetails = useCallback(() => {
    setState(prev => ({
      ...prev,
      slabDetails: []
    }));
    setSelectedRows([]);
    setValidationErrors([]);
  }, []);

  // Validation
  const validateSlabDetail = useCallback((detail: Partial<ISlabDetail>): ValidationError[] => {
    const errors: ValidationError[] = [];

    if (!detail.amountFrom || parseFloat(detail.amountFrom) < 0) {
      errors.push({ field: 'amountFrom', message: 'Invalid amount from value' });
    }

    if (!detail.amountUpTo || parseFloat(detail.amountUpTo) < 0) {
      errors.push({ field: 'amountUpTo', message: 'Invalid amount up to value' });
    }

    if (detail.amountFrom && detail.amountUpTo && 
        parseFloat(detail.amountFrom) > parseFloat(detail.amountUpTo)) {
      errors.push({ field: 'amountUpTo', message: 'Amount up to must be greater than amount from' });
    }

    if (!detail.rate || parseFloat(detail.rate) < 0) {
      errors.push({ field: 'rate', message: 'Invalid rate value' });
    }

    return errors;
  }, []);

  // Sorting
  const handleSort = useCallback((key: keyof ISlabDetail) => {
    setSortConfig(prev => {
      if (prev?.key === key) {
        return {
          key,
          direction: prev.direction === 'asc' ? 'desc' : 'asc'
        };
      }
      return { key, direction: 'asc' };
    });
  }, []);

  const sortedSlabDetails = useMemo(() => {
    if (!sortConfig) return state.slabDetails;

    return [...state.slabDetails].sort((a, b) => {
      const aValue = a[sortConfig.key];
      const bValue = b[sortConfig.key];

      if (aValue === bValue) return 0;

      const comparison = aValue < bValue ? -1 : 1;
      return sortConfig.direction === 'asc' ? comparison : -comparison;
    });
  }, [state.slabDetails, sortConfig]);

  // Filtering
  const filteredSlabDetails = useMemo(() => {
    let filtered = sortedSlabDetails;

    if (filterConfig.amountRange) {
      filtered = filtered.filter(detail => {
        const amount = parseFloat(detail.amountFrom);
        const { min, max } = filterConfig.amountRange!;
        if (min !== undefined && amount < min) return false;
        if (max !== undefined && amount > max) return false;
        return true;
      });
    }

    if (filterConfig.rateRange) {
      filtered = filtered.filter(detail => {
        const rate = parseFloat(detail.rate);
        const { min, max } = filterConfig.rateRange!;
        if (min !== undefined && rate < min) return false;
        if (max !== undefined && rate > max) return false;
        return true;
      });
    }

    return filtered;
  }, [sortedSlabDetails, filterConfig]);

  // Selection
  const toggleRowSelection = useCallback((srNo: number) => {
    setSelectedRows(prev => 
      prev.includes(srNo) 
        ? prev.filter(id => id !== srNo)
        : [...prev, srNo]
    );
  }, []);

  const selectAllRows = useCallback(() => {
    setSelectedRows(filteredSlabDetails.map(detail => detail.srNo));
  }, [filteredSlabDetails]);

  const deselectAllRows = useCallback(() => {
    setSelectedRows([]);
  }, []);

  const deleteSelectedRows = useCallback(() => {
    setState(prev => {
      const remainingDetails = prev.slabDetails
        .filter(detail => !selectedRows.includes(detail.srNo))
        .map((detail, index) => ({ ...detail, srNo: index + 1 }));
      
      return {
        ...prev,
        slabDetails: remainingDetails
      };
    });
    setSelectedRows([]);
  }, [selectedRows]);

  // Loading and Error Management
  const setLoading = useCallback((isLoading: boolean) => {
    setState(prev => ({ ...prev, isLoading }));
  }, []);

  const setError = useCallback((error: string | null) => {
    setState(prev => ({ ...prev, error }));
  }, []);

  // Reset
  const reset = useCallback(() => {
    setState({
      depositType: initialDepositType,
      slabDetails: initialSlabDetails,
      isLoading: false,
      error: null
    });
    setSortConfig(null);
    setFilterConfig({});
    setSelectedRows([]);
    setValidationErrors([]);
  }, [initialDepositType, initialSlabDetails]);

  // Export data
  const exportToJSON = useCallback(() => {
    const data = {
      depositType: state.depositType,
      slabDetails: state.slabDetails,
      exportedAt: new Date().toISOString()
    };
    return JSON.stringify(data, null, 2);
  }, [state]);

  const importFromJSON = useCallback((jsonString: string) => {
    try {
      const data = JSON.parse(jsonString);
      if (data.depositType && data.slabDetails) {
        setState(prev => ({
          ...prev,
          depositType: data.depositType,
          slabDetails: data.slabDetails,
          error: null
        }));
        return true;
      }
      throw new Error('Invalid data format');
    } catch (error) {
      setError('Failed to import data');
      return false;
    }
  }, [setError]);

  return {
    // State
    depositType: state.depositType,
    slabDetails: state.slabDetails,
    isLoading: state.isLoading,
    error: state.error,
    depositTypeOptions,
    
    // Filtered and Sorted Data
    filteredSlabDetails,
    sortConfig,
    filterConfig,
    
    // Selection
    selectedRows,
    validationErrors,
    
    // Handlers
    handleDepositTypeChange,
    handleSlabDetailsUpdate,
    addSlabDetail,
    updateSlabDetail,
    deleteSlabDetail,
    clearAllSlabDetails,
    
    // Validation
    validateSlabDetail,
    setValidationErrors,
    
    // Sorting and Filtering
    handleSort,
    setFilterConfig,
    
    // Selection Handlers
    toggleRowSelection,
    selectAllRows,
    deselectAllRows,
    deleteSelectedRows,
    
    // Utility Functions
    setLoading,
    setError,
    reset,
    exportToJSON,
    importFromJSON
  };
};

export default useDepositSlab;