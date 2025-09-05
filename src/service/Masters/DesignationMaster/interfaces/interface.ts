export interface DesignationData {
  code: string;
  name: string;
  level: string;
}

export interface DesignationHookReturn {
  formData: DesignationData;
  handleChange: (field: keyof DesignationData, value: string) => void;
  handleSave: () => void;
  handleCancel: () => void;
  handleExit: () => void;
}
