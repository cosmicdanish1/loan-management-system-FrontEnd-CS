// useUserManagement.ts
import { useState } from 'react';
import type { 
  UserFormData, 
  RightsTransferDirection, 
  UseUserManagementReturn 
} from '../interface/types';

export const useUserManagement = (): UseUserManagementReturn => {
  const [formData, setFormData] = useState<UserFormData>({
    userName: '',
    password: '',
    confirmPassword: '',
    userLevel: '',
    allowPassTransactions: false,
    defaultRights: [
      'View Reports',
      'Edit Users',
      'Delete Records',
      'Export Data',
      'System Settings',
      'Backup Database',
      'User Management',
      'Financial Reports'
    ],
    rightsAllot: [
      'Admin Access',
      'Supervisor Rights',
      'Manager Override',
      'Audit Trail Access'
    ]
  });

  const [selectedDefaultRights, setSelectedDefaultRights] = useState<string[]>([]);
  const [selectedRightsAllot, setSelectedRightsAllot] = useState<string[]>([]);

  const updateFormData = (field: keyof UserFormData, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const moveRights = (from: RightsTransferDirection, to: RightsTransferDirection) => {
    if (from === 'default' && to === 'allot') {
      const toMove = selectedDefaultRights;
      setFormData(prev => ({
        ...prev,
        defaultRights: prev.defaultRights.filter(right => !toMove.includes(right)),
        rightsAllot: [...prev.rightsAllot, ...toMove]
      }));
      setSelectedDefaultRights([]);
    } else if (from === 'allot' && to === 'default') {
      const toMove = selectedRightsAllot;
      setFormData(prev => ({
        ...prev,
        rightsAllot: prev.rightsAllot.filter(right => !toMove.includes(right)),
        defaultRights: [...prev.defaultRights, ...toMove]
      }));
      setSelectedRightsAllot([]);
    }
  };

  const moveAllRights = (from: RightsTransferDirection, to: RightsTransferDirection) => {
    if (from === 'default' && to === 'allot') {
      setFormData(prev => ({
        ...prev,
        rightsAllot: [...prev.rightsAllot, ...prev.defaultRights],
        defaultRights: []
      }));
      setSelectedDefaultRights([]);
    } else if (from === 'allot' && to === 'default') {
      setFormData(prev => ({
        ...prev,
        defaultRights: [...prev.defaultRights, ...prev.rightsAllot],
        rightsAllot: []
      }));
      setSelectedRightsAllot([]);
    }
  };

  const validateForm = (): boolean => {
    const { userName, password, confirmPassword } = formData;
    
    if (!userName.trim()) {
      return false;
    }
    
    if (!password.trim()) {
      return false;
    }
    
    if (password !== confirmPassword) {
      return false;
    }
    
    return true;
  };

  const resetForm = () => {
    setFormData({
      userName: '',
      password: '',
      confirmPassword: '',
      userLevel: '',
      allowPassTransactions: false,
      defaultRights: [
        'View Reports',
        'Edit Users',
        'Delete Records',
        'Export Data',
        'System Settings',
        'Backup Database',
        'User Management',
        'Financial Reports'
      ],
      rightsAllot: [
        'Admin Access',
        'Supervisor Rights',
        'Manager Override',
        'Audit Trail Access'
      ]
    });
    setSelectedDefaultRights([]);
    setSelectedRightsAllot([]);
  };

  return {
    formData,
    selectedDefaultRights,
    selectedRightsAllot,
    setSelectedDefaultRights,
    setSelectedRightsAllot,
    updateFormData,
    moveRights,
    moveAllRights,
    validateForm,
    resetForm
  };
};
