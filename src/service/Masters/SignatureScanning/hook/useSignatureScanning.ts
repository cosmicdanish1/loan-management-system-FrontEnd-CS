import { useState, useCallback } from 'react';
import type {
  SignatureScanningData,
  SignatureScanningHookReturn
} from '../interface/interface';
import apiService from '../../../../services/api';
import { message } from 'antd';

export const useSignatureScanning = (): SignatureScanningHookReturn => {
  const [data, setData] = useState<SignatureScanningData>({
    memberNumber: '',
    memberName: '',
    signatureData: '',
    loading: false
  });

  const updateMemberNumber = useCallback((value: string) => {
    setData(prev => ({ ...prev, memberNumber: value }));
  }, []);

  const updateMemberName = useCallback((value: string) => {
    setData(prev => ({ ...prev, memberName: value }));
  }, []);

  const searchMember = useCallback(async (memberNo: string) => {
    if (!memberNo) return;

    setData(prev => ({ ...prev, loading: true }));
    try {
      const response = await apiService.getMemberDetails(memberNo);
      if (response && response.success) {
        const member = response.data;
        setData(prev => ({
          ...prev,
          memberId: member.id,
          memberName: `${member.firstName} ${member.lastName}`,
          signatureData: member.signatureImagePath ? `http://localhost:3000/api/v1/members/${member.id}/signature?t=${Date.now()}` : '', // Hacky URL construction, should come from config
          loading: false
        }));
      } else {
        message.warning('Member not found');
        setData(prev => ({ ...prev, loading: false, memberId: undefined, memberName: '', signatureData: '' }));
      }
    } catch (error) {
      console.error(error);
      message.error('Error searching member');
      setData(prev => ({ ...prev, loading: false }));
    }
  }, []);

  const clearSignature = useCallback(async () => {
    if (!data.memberId) {
      setData(prev => ({ ...prev, signatureData: '' }));
      return;
    }

    try {
      await apiService.deleteMemberSignature(data.memberId);
      setData(prev => ({ ...prev, signatureData: '' }));
      message.success('Signature purged');
    } catch (error) {
      message.error('Failed to delete signature');
    }
  }, [data.memberId]);

  const saveSignature = useCallback(() => {
    // Legacy support or placeholder
    if (data.signatureData) {
      message.info('Signature already active');
    }
  }, [data.signatureData]);

  const uploadFile = useCallback(async (file: File) => {
    if (!data.memberId) {
      message.error('Please search for a member first');
      return false;
    }

    // Client-side validation
    const isImage = file.type === 'image/jpeg' || file.type === 'image/png';
    if (!isImage) {
      message.error('You can only upload JPG/PNG file!');
      return false;
    }
    const isLt2M = file.size / 1024 / 1024 < 2;
    if (!isLt2M) {
      message.error('Image must smaller than 2MB!');
      return false;
    }

    setData(prev => ({ ...prev, loading: true }));
    try {
      const response = await apiService.uploadMemberSignature(data.memberId, file);
      if (response.success) {
        message.success('Signature uploaded successfully');
        // Refresh signature image
        setData(prev => ({
          ...prev,
          loading: false,
          signatureData: `http://localhost:3000/api/v1/members/${data.memberId}/signature?t=${Date.now()}`
        }));
        return true;
      } else {
        message.error('Upload failed');
        setData(prev => ({ ...prev, loading: false }));
        return false;
      }
    } catch (error) {
      console.error(error);
      message.error('Upload error');
      setData(prev => ({ ...prev, loading: false }));
      return false;
    }
  }, [data.memberId]);

  return {
    data,
    updateMemberNumber,
    updateMemberName,
    clearSignature,
    saveSignature,
    uploadFile,
    searchMember
  };
};

export default useSignatureScanning;
