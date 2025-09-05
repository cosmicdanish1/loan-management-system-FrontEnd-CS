import { useState, useCallback } from 'react';
import type { OfficeMasterData, OfficeMasterHookReturn } from '../interface/interface';

export const useOfficeMaster = (): OfficeMasterHookReturn => {
  const [data, setData] = useState<OfficeMasterData>({
    branchNo: '',
    name: '',
    divisionRO: '',
    address: '',
    city: ''
  });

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

  const save = useCallback(() => {
    console.log('Office Master saved:', data);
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
