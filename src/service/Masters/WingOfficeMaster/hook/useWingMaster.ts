import { useState, useCallback } from 'react';
import { message } from 'antd';
import type { WingMasterData, WingMasterHookReturn } from '../interface/interface';
import { apiService } from '../../../../services/api';
export const useWingMaster = (): WingMasterHookReturn => {
  const [data, setData] = useState<WingMasterData>({
    wingCode: '',
    name: '',
    state: '1'
  });

  const updateWingCode = useCallback((value: string) => {
    setData(prev => ({ ...prev, wingCode: value }));
  }, []);

  // Auto-detect wing when code is entered
  const fetchWing = useCallback(async (code: string) => {
    if (!code) return;
    try {
      const check = await apiService.getWing(code);
      if (check.success && check.data) {
        const wing = (check.data as any).data || check.data;
        setData(prev => ({
          ...prev,
          name: wing.wingName || wing.wname || '',
          state: wing.state || wing.winstate?.toString() || '1'
        }));
        message.success(`Wing ${code} loaded`);
      }
    } catch { /* not found — user can create new */ }
  }, []);

  const updateName = useCallback((value: string) => {
    setData(prev => ({ ...prev, name: value }));
  }, []);

  const updateState = useCallback((value: string) => {
    setData(prev => ({ ...prev, state: value }));
  }, []);

  const handleOK = useCallback(async () => {
    if (!data.wingCode || !data.name) {
      message.warning('Wing Code and Name are required');
      return;
    }

    try {
      const payload = {
        wingId: data.wingCode,
        wingName: data.name,
        state: data.state
      };

      // Check if exists first? Or just try to create?
      // Ideally we differentiate Create vs Update.
      // Assuming "Code" is PK. If it exists, Update. Else Create.
      // Since we don't have a dedicated "Mode" state, we might try Create first, or fetch.
      // For Simplicity in this "Master" form which usually implies "Add/Edit" mixed:
      // We'll try to fetch to check existence, or use an upsert logic if supported.
      // Here, we'll try a GET first.
      let exists = false;
      try {
        const check = await apiService.getWing(data.wingCode);
        if (check.success && check.data) exists = true;
      } catch { }

      let response;
      if (exists) {
        response = await apiService.updateWing(data.wingCode, payload);
      } else {
        response = await apiService.createWing(payload);
      }

      if (response.success) {
        message.success('Wing Master saved successfully');
      } else {
        message.error(response.message || 'Failed to save Wing');
      }

    } catch (error: any) {
      console.error('Wing Master save error:', error);
      message.error(error.message || 'Error occurred while saving');
    }
  }, [data]);

  const handleCancel = useCallback(() => {
    setData({
      wingCode: '',
      name: '',
      state: '1'
    });
  }, []);

  return {
    data,
    updateWingCode,
    updateName,
    updateState,
    fetchWing,
    handleOK,
    handleCancel
  };
};

export default useWingMaster;
