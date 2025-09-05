import { useState, useCallback } from 'react';
import type { 
  SignatureScanningData, 
  SignatureScanningHookReturn 
} from '../interface/interface';

export const useSignatureScanning = (): SignatureScanningHookReturn => {
  const [data, setData] = useState<SignatureScanningData>({
    memberNumber: '30001358',
    memberName: 'HIMMAT SINGH',
    signatureData: ''
  });

  const updateMemberNumber = useCallback((value: string) => {
    setData(prev => ({ ...prev, memberNumber: value }));
  }, []);

  const updateMemberName = useCallback((value: string) => {
    setData(prev => ({ ...prev, memberName: value }));
  }, []);

  const clearSignature = useCallback(() => {
    setData(prev => ({ ...prev, signatureData: '' }));
  }, []);

  const saveSignature = useCallback(() => {
    // Simulate saving signature
    console.log('Signature saved for:', data.memberName);
  }, [data.memberName]);

  return {
    data,
    updateMemberNumber,
    updateMemberName,
    clearSignature,
    saveSignature
  };
};

export default useSignatureScanning;
