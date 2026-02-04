export interface SignatureScanningData {
  memberNumber: string;
  memberName: string;
  signatureData?: string; // base64 or url
  memberId?: number;
  loading: boolean;
}

export interface SignatureScanningHookReturn {
  data: SignatureScanningData;
  updateMemberNumber: (value: string) => void;
  updateMemberName: (value: string) => void;
  clearSignature: () => void;
  saveSignature: () => void;
  uploadFile: (file: File) => Promise<boolean>;
  searchMember: (memberNo: string) => Promise<void>;
}
