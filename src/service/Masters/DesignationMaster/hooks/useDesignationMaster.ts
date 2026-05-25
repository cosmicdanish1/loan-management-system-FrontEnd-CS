import { useState, useCallback } from 'react';
import type { DesignationData, DesignationHookReturn } from '../interfaces/interface';
import { apiService } from '../../../../services/api';

const notify = async (type: 'info' | 'warning' | 'error', title: string, msg: string, detail: string) => {
  if ((window as any).electronAPI?.showMessageBox) {
    await (window as any).electronAPI.showMessageBox({ type, title, message: msg, detail, buttons: ['OK'], defaultId: 0 });
  } else {
    alert(`[${type.toUpperCase()}] ${msg}\n\n${detail}`);
  }
};

export const useDesignationMaster = (): DesignationHookReturn => {
  const [formData, setFormData] = useState<DesignationData>({
    code: '',
    name: '',
    level: ''
  });

  // BUG FIX: track whether this code already exists in DB so we can route create vs update.
  // Previously handleSave always called createDesignation — entering an existing code
  // caused a DB unique constraint 500 error instead of updating the record.
  const [isExisting, setIsExisting] = useState(false);

  const handleChange = useCallback((field: keyof DesignationData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (field === 'code') setIsExisting(false); // reset mode when code changes
  }, []);

  // Called on blur of the Code field — load if exists so user sees current values
  const fetchDesignation = useCallback(async (code: string) => {
    if (!code) return;
    try {
      const response = await apiService.getDesignation(code);
      if (response.success && response.data) {
        const d = (response.data as any).data || response.data;
        setFormData({
          code: d.code || code,
          name: d.name || d.designationName || '',
          level: d.level != null ? d.level.toString() : ''
        });
        setIsExisting(true);
      }
    } catch {
      // Code not found — new record, keep user's input
      setIsExisting(false);
    }
  }, []);

  const handleSave = useCallback(async () => {
    if (!formData.code || !formData.name) {
      await notify('warning', 'Input Validation Error', 'Code and Name Required', 'Please enter both Designation Code and Name before saving.');
      return;
    }

    try {
      const dto = {
        code: formData.code,
        name: formData.name,
        level: formData.level ? parseInt(formData.level) : undefined
      };

      let response;
      if (isExisting) {
        response = await apiService.updateDesignation(formData.code, dto);
      } else {
        response = await apiService.createDesignation(dto);
      }

      if (response.success) {
        await notify(
          'info',
          'electron-react-ts',
          `Designation ${isExisting ? 'Updated' : 'Created'} Successfully!`,
          `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n` +
          `CODE   : ${formData.code}\n` +
          `NAME   : ${formData.name}\n` +
          `LEVEL  : ${formData.level || '—'}\n` +
          `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n` +
          `✓ ${isExisting ? 'Updated' : 'Saved to'} designation master`
        );
        setFormData({ code: '', name: '', level: '' });
        setIsExisting(false);
      } else {
        await notify('error', 'Designation Error', `Failed to ${isExisting ? 'Update' : 'Create'} Designation`, response.message || 'An unexpected error occurred.');
      }
    } catch (error: any) {
      await notify('error', 'System Connection Error', 'Unable to Connect to Server', `Technical details: ${error.message}`);
    }
  }, [formData, isExisting]);

  const handleCancel = useCallback(() => {
    setFormData({ code: '', name: '', level: '' });
    setIsExisting(false);
  }, []);

  const handleExit = useCallback(() => {
    if (window.electron?.ipcRenderer) {
      window.electron.ipcRenderer.send('close-window');
    }
  }, []);

  return {
    formData,
    handleChange,
    fetchDesignation,
    handleSave,
    handleCancel,
    handleExit
  };
};
