// types.ts
export interface User {
    id: string;
    userName: string;
    password: string;
    userLevel: string;
    allowPassTransactions: boolean;
    defaultRights: string[];
    rightsAllot: string[];
  }
  
  export interface UserFormData {
    userName: string;
    password: string;
    confirmPassword: string;
    userLevel: string;
    allowPassTransactions: boolean;
    defaultRights: string[];
    rightsAllot: string[];
  }
  
  export type UserLevel = 'admin' | 'manager' | 'user' | 'guest';
  
  export type RightsTransferDirection = 'default' | 'allot';
  
  export interface UseUserManagementReturn {
    formData: UserFormData;
    selectedDefaultRights: string[];
    selectedRightsAllot: string[];
    setSelectedDefaultRights: (rights: string[]) => void;
    setSelectedRightsAllot: (rights: string[]) => void;
    updateFormData: (field: keyof UserFormData, value: any) => void;
    moveRights: (from: RightsTransferDirection, to: RightsTransferDirection) => void;
    moveAllRights: (from: RightsTransferDirection, to: RightsTransferDirection) => void;
    validateForm: () => boolean;
    resetForm: () => void;
  }
