export interface SignatureScanningData {
  memberNumber: string;
  memberName: string;
  signatureData?: string;
}

export interface SignatureScanningHookReturn {
  data: SignatureScanningData;
  updateMemberNumber: (value: string) => void;
  updateMemberName: (value: string) => void;
  clearSignature: () => void;
  saveSignature: () => void;
}
