// useDefaultRights.ts
import { useState, useEffect } from 'react';
import { message } from 'antd';
import { apiService } from '../../../../../services/api';
import type {
  DefaultRightsFormData,
  UseDefaultRightsReturn
} from '../interface/types';

export const useDefaultRights = (): UseDefaultRightsReturn => {
  const [formData, setFormData] = useState<DefaultRightsFormData>({
    userLevel: '',
    menuRights: []
  });

  const [selectedUserLevel, setSelectedUserLevel] = useState<string>('');
  const [userLevels, setUserLevels] = useState<{ value: string; label: string }[]>([]);

  // 1. Initial Load: Fetch all possible user levels and all menu items
  useEffect(() => {
    const initializeData = async () => {
      try {
        const [levelsRes, menusRes] = await Promise.all([
          apiService.getRoleLevels(),
          apiService.getRoleMenus()
        ]);

        if (levelsRes.success && levelsRes.data) {
          setUserLevels(levelsRes.data.map((l: any) => ({
            value: l.userlevelid.toString(),
            label: l.userlevel
          })));
        }

        if (menusRes && menusRes.success && menusRes.data) {
          // Initialize form with all menus (none selected yet)
          setFormData(prev => ({
            ...prev,
            menuRights: (menusRes.data as any[]).map((m: any) => ({
              id: `right_${m.menuid}`,
              code: m.menuid.toString(),
              description: (() => {
                // Use menudesc if it has meaningful text (not just numbers/dots)
                if (m.menudesc && /[a-zA-Z]/.test(m.menudesc)) {
                  return m.menudesc;
                }
                // Fall back to menuname — strip 'mnu' prefix and convert camelCase
                const name = (m.menuname || '').replace(/^mnu/i, '');
                // If it already has spaces (e.g. "Loan Payment"), use as-is
                if (name.includes(' ')) return name;
                // Otherwise convert camelCase to words
                return name.replace(/([A-Z])/g, ' $1').trim() || m.menuname;
              })(),
              isSelected: false,
              isEnabled: true
            }))
          }));
        }
      } catch (err) {
        console.error('Failed to initialize Role Management data:', err);
        message.error('Critical Error: Failed to load role/menu matrix from database.');
      }
    };

    initializeData();
  }, []);

  // 2. Selection Sync: When user level changes, fetch its saved default rights
  useEffect(() => {
    const fetchDefaults = async () => {
      if (!selectedUserLevel) return;

      try {
        const response = await apiService.getRoleDefaultRights(parseInt(selectedUserLevel));
        if (response.success && response.data) {
          const savedMenuIds = response.data; // Array of numbers

          setFormData(prev => ({
            ...prev,
            userLevel: selectedUserLevel,
            menuRights: prev.menuRights.map(right => ({
              ...right,
              isSelected: savedMenuIds.includes(parseInt(right.code))
            }))
          }));
        }
      } catch (err) {
        console.error('Failed to fetch default rights:', err);
        message.error('Failed to synchronize default rights for the selected level.');
      }
    };

    fetchDefaults();
  }, [selectedUserLevel]);

  const updateUserLevel = (level: string) => {
    setSelectedUserLevel(level);
  };

  const toggleMenuRight = (rightId: string) => {
    setFormData(prev => ({
      ...prev,
      menuRights: prev.menuRights.map(right =>
        right.id === rightId
          ? { ...right, isSelected: !right.isSelected }
          : right
      )
    }));
  };

  const toggleAllRights = (selectAll: boolean) => {
    setFormData(prev => ({
      ...prev,
      menuRights: prev.menuRights.map(right => ({
        ...right,
        isSelected: selectAll && right.isEnabled
      }))
    }));
  };

  const saveDefaultRights = async () => {
    if (!selectedUserLevel) return;

    try {
      const selectedMenuIds = formData.menuRights
        .filter(right => right.isSelected)
        .map(right => parseInt(right.code));

      const response = await apiService.updateRoleDefaultRights(
        parseInt(selectedUserLevel),
        selectedMenuIds
      );

      if (response.success) {
        const levelLabel = userLevels.find(l => l.value === selectedUserLevel)?.label || 'Selected Level';

        if (window.electronAPI?.showMessageBox) {
          await window.electronAPI.showMessageBox({
            type: 'info',
            title: 'Role Governance System',
            message: 'Default Access Matrix Synchronized!',
            detail: `TARGET USER LEVEL : ${levelLabel.toUpperCase()}\nGRANTED RIGHTS : ${selectedMenuIds.length} Modules\nREVOKED RIGHTS : ${formData.menuRights.length - selectedMenuIds.length} Modules\n\n✓ Database updated successfully`,
            buttons: ['Acknowledge'],
            defaultId: 0,
          });
        } else {
          message.success(`Security policy updated for ${levelLabel}`);
        }
      } else {
        throw new Error(response.error || 'Backend rejected synchronization');
      }
    } catch (err: any) {
      if (window.electronAPI?.showMessageBox) {
        await window.electronAPI.showMessageBox({
          type: 'error',
          title: 'Governance Synchronization Failure',
          message: 'Failed to update access matrix.',
          detail: `TECHNICAL ERROR : ${err.message}`,
          buttons: ['Try Again'],
          defaultId: 0,
        });
      } else {
        message.error(`Policy update failed: ${err.message}`);
      }
    }
  };

  const resetForm = () => {
    setFormData(prev => ({
      ...prev,
      menuRights: prev.menuRights.map(right => ({
        ...right,
        isSelected: false
      }))
    }));
    setSelectedUserLevel('');
  };

  const getSelectedRightsCount = (): number => {
    return formData.menuRights.filter(right => right.isSelected).length;
  };

  const getTotalRightsCount = (): number => {
    return formData.menuRights.length;
  };

  const createRole = async (roleName: string) => {
    try {
      const response = await apiService.createRoleLevel(roleName);
      if (response.success) {
        // Refresh levels
        const levelsRes = await apiService.getRoleLevels();
        if (levelsRes.success && levelsRes.data) {
          setUserLevels(levelsRes.data.map((l: any) => ({
            value: l.userlevelid.toString(),
            label: l.userlevel
          })));
        }
        message.success('New control level established successfully');
      } else {
        throw new Error(response.error || 'Failed to create role');
      }
    } catch (err: any) {
      console.error('Create role error:', err);
      message.error(err.message || 'Failed to create new role level');
    }
  };

  return {
    formData,
    selectedUserLevel,
    userLevels,
    updateUserLevel,
    toggleMenuRight,
    toggleAllRights,
    saveDefaultRights,
    resetForm,
    getSelectedRightsCount,
    getTotalRightsCount,
    createRole
  };
};
