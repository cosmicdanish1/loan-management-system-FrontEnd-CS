export interface MemberBalance {
  id?: string;
  memberId: string;
  memberName: string;
  memberPhone: string;
  memberAddress: string;
  memberNid: string;
  memberPhoto: string;
  memberType: string;
  memberStatus: string;
  memberJoinDate: string;
  memberExpireDate: string;
  memberBalance: number;
  memberTotalDeposit: number;
  memberTotalWithdraw: number;
  memberTotalLoan: number;
  memberTotalLoanPaid: number;
  memberTotalLoanDue: number;
  createdAt?: string;
  updatedAt?: string;
}
