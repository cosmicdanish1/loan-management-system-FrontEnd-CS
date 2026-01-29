// useUserManagement.ts
import { useState, useEffect, useCallback } from 'react';
import { message } from 'antd';
import { apiService } from '../../../../../services/api';
import type {
  UserFormData,
  RightsTransferDirection,
  UseUserManagementReturn,
  User
} from '../interface/types';

export const useUserManagement = (): UseUserManagementReturn => {
  const [formData, setFormData] = useState<UserFormData>({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    firstName: '',
    lastName: '',
    userLevel: '',
    allowPassTransactions: false,
    availablePermissions: [],
    assignedPermissions: []
  });

  const [selectedDefaultRights, setSelectedDefaultRights] = useState<string[]>([]);
  const [selectedRightsAllot, setSelectedRightsAllot] = useState<string[]>([]);
  const [rolePermissionsMapping, setRolePermissionsMapping] = useState<any[]>([]);
  const [isUpdating, setIsUpdating] = useState(false);
  const [existingUserId, setExistingUserId] = useState<number | null>(null);
  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [isLoadingUsers, setIsLoadingUsers] = useState(false);

  // Fetch all possible permissions to populate available pool
  const fetchAllPermissions = useCallback(async () => {
    try {
      const response = await apiService.getRolePermissions();
      if (response.success && response.data) {
        const data = response.data;
        setRolePermissionsMapping(data);

        // Flatten all permissions to create a master pool
        const masterPool = Array.from(new Set(data.flatMap((m: any) => m.permissions))) as string[];
        setFormData(prev => ({
          ...prev,
          availablePermissions: masterPool.filter(p => !prev.assignedPermissions.includes(p))
        }));
      }
    } catch (err) {
      console.error('Failed to fetch permissions:', err);
    }
  }, []);

  const fetchAllUsers = useCallback(async () => {
    setIsLoadingUsers(true);
    try {
      const response = await apiService.getUsers({ limit: 1000 });
      if (response.success && response.data) {
        setAllUsers(response.data.users || []);
      } else {
        setAllUsers([]);
      }
    } catch (err) {
      console.error('Failed to fetch users:', err);
      setAllUsers([]);
    } finally {
      setIsLoadingUsers(false);
    }
  }, []);

  useEffect(() => {
    fetchAllPermissions();
    fetchAllUsers();
  }, [fetchAllPermissions, fetchAllUsers]);

  const updateFormData = (field: keyof UserFormData, value: any) => {
    setFormData(prev => {
      const newData = { ...prev, [field]: value };

      if (field === 'userLevel' && value && !isUpdating) {
        const roleMapping = rolePermissionsMapping.find(m => m.role === value);
        if (roleMapping) {
          const rolePermissions = roleMapping.permissions;
          const masterPool = Array.from(new Set(rolePermissionsMapping.flatMap((m: any) => m.permissions))) as string[];

          return {
            ...newData,
            assignedPermissions: rolePermissions,
            availablePermissions: masterPool.filter(p => !rolePermissions.includes(p))
          };
        }
      }

      return newData;
    });
  };

  const loadUser = useCallback((user: User) => {
    setIsUpdating(true);
    setExistingUserId(user.id);

    const masterPool = Array.from(new Set(rolePermissionsMapping.flatMap((m: any) => m.permissions))) as string[];

    setFormData({
      username: user.username,
      email: user.email,
      password: '',
      confirmPassword: '',
      firstName: user.firstName,
      lastName: user.lastName,
      userLevel: user.role,
      allowPassTransactions: (user as any).allowPassTransactions ?? false,
      assignedPermissions: user.permissions || [],
      availablePermissions: masterPool.filter(p => !(user.permissions || []).includes(p))
    });
    message.success(`User '${user.username}' loaded for modification`);
  }, [rolePermissionsMapping]);

  const fetchUser = async (usernameToSearch?: string) => {
    const target = usernameToSearch || formData.username;
    if (!target) {
      message.warning('Please enter a user name to search');
      return;
    }

    try {
      const response = await apiService.getUserByUsername(target);
      if (response.success && response.data) {
        const data = response.data;
        const user = data.users.find((u: any) => u.username.toLowerCase() === target.toLowerCase());

        if (user) {
          loadUser(user);
        } else {
          message.info('No existing user found. You can create a new one.');
          setIsUpdating(false);
          setExistingUserId(null);
        }
      }
    } catch (err) {
      console.error('Fetch user failed:', err);
      message.error('Identity lookup failed');
    }
  };

  const moveRights = (from: RightsTransferDirection, to: RightsTransferDirection) => {
    if (from === 'default' && to === 'allot') {
      const toMove = selectedDefaultRights;
      setFormData(prev => ({
        ...prev,
        availablePermissions: prev.availablePermissions.filter(right => !toMove.includes(right)),
        assignedPermissions: [...prev.assignedPermissions, ...toMove]
      }));
      setSelectedDefaultRights([]);
    } else if (from === 'allot' && to === 'default') {
      const toMove = selectedRightsAllot;
      setFormData(prev => ({
        ...prev,
        assignedPermissions: prev.assignedPermissions.filter(right => !toMove.includes(right)),
        availablePermissions: [...prev.availablePermissions, ...toMove]
      }));
      setSelectedRightsAllot([]);
    }
  };

  const moveAllRights = (from: RightsTransferDirection, to: RightsTransferDirection) => {
    if (from === 'default' && to === 'allot') {
      setFormData(prev => ({
        ...prev,
        assignedPermissions: [...prev.assignedPermissions, ...prev.availablePermissions],
        availablePermissions: []
      }));
      setSelectedDefaultRights([]);
    } else if (from === 'allot' && to === 'default') {
      setFormData(prev => ({
        ...prev,
        availablePermissions: [...prev.availablePermissions, ...prev.assignedPermissions],
        assignedPermissions: []
      }));
      setSelectedRightsAllot([]);
    }
  };

  const validateForm = (): boolean => {
    const { username, password, confirmPassword, userLevel } = formData;

    if (!username.trim() || !userLevel) {
      message.error('User Name and User Level are mandatory');
      return false;
    }

    if (!isUpdating && !password.trim()) {
      message.error('Password is required for new users');
      return false;
    }

    if (password && password !== confirmPassword) {
      message.error('Passwords do not match');
      return false;
    }

    return true;
  };

  const resetForm = () => {
    setIsUpdating(false);
    setExistingUserId(null);
    setFormData({
      username: '',
      email: '',
      password: '',
      confirmPassword: '',
      firstName: '',
      lastName: '',
      userLevel: '',
      allowPassTransactions: false,
      availablePermissions: Array.from(new Set(rolePermissionsMapping.flatMap((m: any) => m.permissions))) as string[],
      assignedPermissions: []
    });
    setSelectedDefaultRights([]);
    setSelectedRightsAllot([]);
  };

  const saveUser = async () => {
    if (!validateForm()) return;

    try {
      const email = formData.email || `${formData.username.toLowerCase()}@bank.local`;
      const firstName = formData.firstName || formData.username;
      const lastName = formData.lastName || 'User';

      const payload: any = {
        username: formData.username,
        email,
        firstName,
        lastName,
        role: formData.userLevel,
        permissions: formData.assignedPermissions,
        isActive: true
      };

      if (formData.password) {
        payload.password = formData.password;
      }

      let response;
      if (isUpdating) {
        response = await apiService.updateUser(existingUserId!, payload);
      } else {
        response = await apiService.createUser(payload);
      }

      if (!response.success) {
        throw new Error(response.error || 'Identity synchronization failed');
      }

      // Success Notification with Premium UI (matching Loan Application)
      if (window.electronAPI?.showMessageBox) {
        await window.electronAPI.showMessageBox({
          type: 'info',
          title: 'Identity Synchronization System',
          message: isUpdating ? 'User Identity Updated Successfully!' : 'New User Identity Created Successfully!',
          detail: `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n` +
            `IDENTITY USERNAME   : ${formData.username}\n` +
            `ACCESS LEVEL        : ${formData.userLevel.toUpperCase()}\n` +
            `PRIMARY EMAIL       : ${email}\n` +
            `IDENTITY FULL NAME  : ${firstName} ${lastName}\n` +
            `ASSIGNED PRIVILEGES : ${formData.assignedPermissions.length} Rights\n` +
            `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n` +
            `✓ users table synchronized\n` +
            `✓ usermaster legacy mapping complete\n` +
            `✓ Role-based access control (RBAC) active`,
          buttons: ['OK'],
          defaultId: 0,
        });
      } else {
        message.success(isUpdating ? 'User identity updated successfully' : 'User identity created successfully');
      }

      resetForm();
      fetchAllUsers(); // Refresh list after save
    } catch (err: any) {
      if (window.electronAPI?.showMessageBox) {
        await window.electronAPI.showMessageBox({
          type: 'error',
          title: 'Identity Synchronization Error',
          message: 'Failed to process user identity.',
          detail: `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n` +
            `TECHNICAL ERROR : ${err.message || 'Matrix connection failed'}\n` +
            `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n` +
            `💡 TROUBLESHOOTING:\n` +
            `• Ensure the database server is reachable\n` +
            `• Check if the username is already taken\n` +
            `• Verify your network connection to the host`,
          buttons: ['Try Again'],
          defaultId: 0,
        });
      } else {
        message.error(err.message || 'Matrix connection failed');
      }
    }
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
    resetForm,
    saveUser,
    isUpdating,
    fetchUser,
    allUsers,
    isLoadingUsers,
    loadUser,
    fetchAllUsers
  };
};
