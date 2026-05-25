import { useState, useCallback } from 'react';
import type { OfficeMasterData, OfficeMasterHookReturn } from '../interface/interface';
import { apiService } from '../../../../services/api';

const notify = async (type: 'info' | 'warning' | 'error', title: string, message: string, detail: string) => {
    if ((window as any).electronAPI?.showMessageBox) {
        await (window as any).electronAPI.showMessageBox({ type, title, message, detail, buttons: ['OK'], defaultId: 0 });
    } else {
        alert(`[${type.toUpperCase()}] ${message}\n\n${detail}`);
    }
};

export const useOfficeMaster = (): OfficeMasterHookReturn => {
  const [data, setData] = useState<OfficeMasterData>({
    branchNo: '',
    name: '',
    divisionRO: '',
    address: '',
    city: ''
  });

  const fetchOffice = async (id: number) => {
    try {
      const response = await apiService.getOffice(id);
      if (response.success && response.data) {
        const office = (response.data as any).data || response.data;
        setData({
          branchNo: (office.officeId || office.officeno || id).toString(),
          name: office.officeName || office.office_name || '',
          divisionRO: office.division || '',
          address: office.address || '',
          city: office.city || ''
        });
      }
    } catch (e) {
      console.error("Failed to fetch office", e);
    }
  };

  const updateBranchNo = useCallback((value: string) => {
    setData(prev => ({ ...prev, branchNo: value }));
  }, []);

  const updateName = useCallback((value: string) => {
    setData(prev => ({ ...prev, name: value }));
  }, []);

  const updateDivisionRO = useCallback((value: string) => {
    setData(prev => ({ ...prev, divisionRO: value }));
  }, []);

  const updateAddress = useCallback((value: string) => {
    setData(prev => ({ ...prev, address: value }));
  }, []);

  const updateCity = useCallback((value: string) => {
    setData(prev => ({ ...prev, city: value }));
  }, []);

  const save = useCallback(async () => {
    if (!data.name) {
      await notify('warning', 'Input Validation Error', 'Office Name Required', 'Please enter an office name before saving.');
      return;
    }

    // BUG FIX: branchNo is required for both create and update — officeno is NOT NULL in DB.
    // Without this check, creating with empty branchNo sends officeId:undefined → DB constraint violation.
    if (!data.branchNo || isNaN(parseInt(data.branchNo))) {
      await notify('warning', 'Input Validation Error', 'Branch No Required', 'Please enter a valid numeric Branch / Office No before saving.');
      return;
    }

    try {
      const officeId = parseInt(data.branchNo);
      const payload = {
        officeId,
        officeName: data.name,
        division: data.divisionRO,
        address: data.address,
        city: data.city
      };

      let response;
      // Check update vs create by trying to fetch the office first
      try {
        await apiService.getOffice(officeId);
        // If no exception, office exists — update
        response = await apiService.updateOffice(officeId, payload);
      } catch {
        // Not found — create
        response = await apiService.createOffice(payload);
      }

      if (response.success) {
        await notify(
          'info',
          'electron-react-ts',
          'Office Master Saved Successfully!',
          `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n` +
          `OFFICE NO   : ${data.branchNo}\n` +
          `OFFICE NAME : ${data.name}\n` +
          `DIVISION/RO : ${data.divisionRO || '—'}\n` +
          `CITY        : ${data.city || '—'}\n` +
          `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n` +
          `✓ Saved to office master`
        );
      } else {
        await notify('error', 'Office Master Error', 'Failed to Save Office', response.message || 'An unexpected error occurred.');
      }

    } catch (error: any) {
      console.error('Office Master save error:', error);
      await notify('error', 'System Connection Error', 'Unable to Connect to Server', `Technical details: ${error.message}`);
    }
  }, [data]);

  const reset = useCallback(() => {
    setData({ branchNo: '', name: '', divisionRO: '', address: '', city: '' });
  }, []);

  return {
    data,
    updateBranchNo,
    updateName,
    updateDivisionRO,
    updateAddress,
    updateCity,
    save,
    reset
  };
};

export default useOfficeMaster;
