import { useState, useCallback, useEffect } from 'react';
import { message } from 'antd';
import type { OfficeMasterData, OfficeMasterHookReturn } from '../interface/interface';
import { apiService } from '../../../../services/api';

export const useOfficeMaster = (): OfficeMasterHookReturn => {
  const [data, setData] = useState<OfficeMasterData>({
    branchNo: '',
    name: '',
    divisionRO: '',
    address: '',
    city: ''
  });

  // Optional: If we want to fetch an office when branchNo is typed
  // However, input is auto-gen for New, so maybe we use a search modal in full implementation.
  // For now, we'll assume basic Create/Update similar to other forms.
  const fetchOffice = async (id: number) => {
    try {
      const response = await apiService.getOffice(id);
      if (response.success && response.data) {
        // Handle double-wrapped response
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
    // If user enters a number, we could potentially trigger a fetch
    if (value && !isNaN(Number(value))) {
      // Debounce fetching would be ideal here
    }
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
      message.error("Office Name is required");
      return;
    }

    try {
      const payload = {
        officeId: data.branchNo ? parseInt(data.branchNo) : undefined,
        officeName: data.name,
        division: data.divisionRO,
        address: data.address,
        city: data.city
      };

      let response;
      if (data.branchNo) {
        // Update existing
        response = await apiService.updateOffice(parseInt(data.branchNo), payload);
      } else {
        // Create New
        // Note: If ID is auto-gen by DB, we don't send it. But our Entity has no @Generated.
        // Assuming User enters ID for now as per schema (officeno NOT NULL).
        // If the input says "AUTO-GEN" placeholder, we might need to handle ID generation in backend or expect user input.
        // For this implementation, we'll send what we have.
        response = await apiService.createOffice(payload);
      }

      if (response.success) {
        message.success('Office Master saved successfully');
      } else {
        message.error(response.message || 'Failed to save Office');
      }

    } catch (error: any) {
      console.error('Office Master save error:', error);
      message.error(error.message || 'Error occurred while saving');
    }
  }, [data]);

  const reset = useCallback(() => {
    setData({
      branchNo: '',
      name: '',
      divisionRO: '',
      address: '',
      city: ''
    });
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
