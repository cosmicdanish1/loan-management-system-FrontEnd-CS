export interface BalanceData {
  opening: string;
  current: string;
}

export interface Member {
  id: string;
  name: string;
  // Add other member properties as needed
}

export interface MemberBalanceData {
  shareAmount: string;
  savingAmount: string;
  rdAmount: string;
  fdAmount: string;
  suspense: string;
  deposit: BalanceData;
  loan: {
    loan1: BalanceData;
    loan2: BalanceData;
    loan3: BalanceData;
  };
  misc: {
    misc1: string;
    misc2: string;
  };
}

export interface MemberBalanceHookReturn {
  formData: MemberBalanceData;
  setFormData: React.Dispatch<React.SetStateAction<MemberBalanceData>>;
  wing: string;
  setWing: (value: string) => void;
  members: Member[];
  selectedMember: Member | null;
  setSelectedMember: (member: Member | null) => void;
  setSuspense: (value: string) => void;
  setShareAmount: (value: string) => void;
  setSavingAmount: (value: string) => void;
  setRdAmount: (value: string) => void;
  setFdAmount: (value: string) => void;
  handleChange: <K extends keyof MemberBalanceData>(
    field: K,
    value: MemberBalanceData[K] | ((prev: MemberBalanceData[K]) => MemberBalanceData[K])
  ) => void;
  save: () => void;
  reset: () => void;
}
