import { useState, useCallback } from 'react';
import type { DesignationData, DesignationHookReturn } from '../interfaces/interface';
import { apiService } from '../../../../services/api';
import { message } from 'antd';

export const useDesignationMaster = (): DesignationHookReturn => {
  const [formData, setFormData] = useState<DesignationData>({
    code: '',
    name: '',
    level: ''
  });

  const handleChange = useCallback((field: keyof DesignationData, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  }, []);

  const handleSave = useCallback(async () => {
    if (!formData.code || !formData.name) {
      message.error('Code and Name are required');
      return;
    }

    try {
      const response = await apiService.createDesignation({
        code: formData.code,
        name: formData.name,
        level: formData.level ? parseInt(formData.level) : undefined
      });

      if (response.success) {
        message.success('Designation created successfully');
        setFormData({ code: '', name: '', level: '' });
      } else {
        message.error(response.message || 'Failed to create designation');
      }
    } catch (error: any) {
      message.error(error.message || 'Error creating designation');
    }
  }, [formData]);

  const handleCancel = useCallback(() => {
    setFormData({ code: "", name: "", level: "" });
  }, []);

  const handleExit = useCallback(() => {
    if (window.electron?.ipcRenderer) {
      window.electron.ipcRenderer.send('close-window');
    }
  }, []);

  return {
    formData,
    handleChange,
    handleSave,
    handleCancel,
    handleExit
  };
};
