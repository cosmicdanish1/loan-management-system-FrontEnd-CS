import { useState, useCallback } from 'react';
import type { DesignationData, DesignationHookReturn } from '../interfaces/interface';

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

  const handleSave = useCallback(() => {
    alert("Saved: " + JSON.stringify(formData, null, 2));
  }, [formData]);

  const handleCancel = useCallback(() => {
    setFormData({ code: "", name: "", level: "" });
  }, []);

  const handleExit = useCallback(() => {
    alert("Exit clicked");
  }, []);

  return {
    formData,
    handleChange,
    handleSave,
    handleCancel,
    handleExit
  };
};
