// interface/ImportDemandListInterfaces.ts

export type ImportType = 'LOAN_SHARES' | 'RD_COLLECTION';

export interface DemandListItem {
    key: string;
    memberId: string;
    memberName: string;
    department: string;
    demandAmount: number;
    status: 'Valid' | 'Error';
    remarks?: string;
}

export interface ImportConfig {
    monthStr: string;
    yearStr: string;
    file: File | null;
    importType: ImportType;
}

export interface ImportDemandListHookReturn {
    importConfig: ImportConfig;
    previewData: DemandListItem[];
    isUploading: boolean;
    uploadProgress: number;
    currentStep: number; // 0: Upload, 1: Preview/Validate, 2: Complete
    updateConfig: (field: keyof ImportConfig, value: any) => void;
    handleFileSelect: (file: File) => void;
    handleProcess: () => void;
    handleReset: () => void;
    handleExit: () => void;
}
