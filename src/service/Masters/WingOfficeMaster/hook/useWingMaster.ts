import { useState, useCallback } from 'react';
import type { WingMasterData, WingMasterHookReturn } from '../interface/interface';

export const useWingMaster = (): WingMasterHookReturn => {
  const [data, setData] = useState<WingMasterData>({
    wingCode: '',
    name: '',
    state: '1'
  });

  const updateWingCode = useCallback((value: string) => {
    setData(prev => ({ ...prev, wingCode: value }));
  }, []);

  const updateName = useCallback((value: string) => {
    setData(prev => ({ ...prev, name: value }));
  }, []);

  const updateState = useCallback((value: string) => {
    setData(prev => ({ ...prev, state: value }));
  }, []);

  const handleOK = useCallback(() => {
    console.log('Wing Master OK:', data);
  }, [data]);

  const handleCancel = useCallback(() => {
    console.log('Wing Master Cancel');
  }, []);

  return {
    data,
    updateWingCode,
    updateName,
    updateState,
    handleOK,
    handleCancel
  };
};

export default useWingMaster;
