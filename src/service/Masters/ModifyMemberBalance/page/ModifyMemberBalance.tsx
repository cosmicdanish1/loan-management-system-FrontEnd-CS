import React, { useCallback } from 'react';
import { useModifyMemberBalance } from '../hooks/useModifyMemberBalance';
import type { MemberBalanceData } from '../interfaces/interface';

const ModifyMemberBalance: React.FC = () => {
  const { 
    formData, 
    setFormData,
    wing, 
    setWing, 
    members, 
    selectedMember, 
    setSelectedMember,
    setSuspense,
    setShareAmount,
    setSavingAmount,
    setRdAmount,
    setFdAmount,
    save,
    reset
  } = useModifyMemberBalance();

  // Helper function to handle nested object updates
  const handleNestedChange = useCallback(
    <K extends keyof MemberBalanceData>(
      field: K,
      key: string,
      value: string
    ) => {
      setFormData((prev) => ({
        ...prev,
        [field]: {
          ...(prev[field] as Record<string, unknown>),
          [key]: value
        }
      } as MemberBalanceData));
    },
    [setFormData]
  );

  return (
    <div className="w-full h-screen bg-gray-50 flex flex-col items-center p-6">
      <div className="w-[80%] bg-white border rounded shadow-md p-4">
        <h2 className="text-lg font-semibold text-blue-800 mb-4">
          Update Member Balance
        </h2>
        
        {/* Action Buttons */}
        <div className="flex justify-end space-x-2 mb-4">
          <button 
            onClick={save}
            className="px-4 py-1 bg-blue-500 text-white rounded hover:bg-blue-600 text-sm"
          >
            Save
          </button>
          <button 
            onClick={reset}
            className="px-4 py-1 bg-gray-200 rounded hover:bg-gray-300 text-sm"
          >
            Reset
          </button>
        </div>

        {/* Select Wing */}
        <div className="flex items-center mb-4">
          <label className="w-32 text-sm font-medium">Select Wing</label>
          <select
            className="flex-1 border px-2 py-1 rounded"
            value={wing}
            onChange={(e) => setWing(e.target.value)}
          >
            <option value="">-- Select --</option>
            <option value="A">Wing A</option>
            <option value="B">Wing B</option>
            <option value="C">Wing C</option>
          </select>
        </div>

        {/* Member navigation */}
        <div className="flex items-center mb-4">
          <label className="w-32 text-sm font-medium">Member</label>
          <div className="flex items-center space-x-1">
            <button className="px-2 py-1 border rounded">&lt;&lt;</button>
            <button className="px-2 py-1 border rounded">&lt;</button>
            <select
              className="w-48 border px-2 py-1 rounded"
              value={selectedMember?.id || ''}
              onChange={(e) => {
                const member = members.find(m => m.id === e.target.value) || null;
                setSelectedMember(member);
              }}
            >
              <option value="">-- Select Member --</option>
              {members.map((member) => (
                <option key={member.id} value={member.id}>
                  {member.name}
                </option>
              ))}
            </select>
            <button className="px-2 py-1 border rounded">&gt;</button>
            <button className="px-2 py-1 border rounded">&gt;&gt;</button>
            <button className="px-2 py-1 border rounded">...</button>
          </div>
        </div>

        {/* Table-like form */}
        <div className="grid grid-cols-3 gap-4 border-t border-b py-4">
          <div className="text-sm font-semibold text-purple-800">SHARES</div>
          <input
            type="text"
            placeholder="Opening Balance"
            value={formData.shareAmount}
            onChange={(e) => setShareAmount(e.target.value)}
            className="border px-2 py-1 rounded"
          />
          <input
            type="text"
            placeholder="Install/Contri Amount"
            value={formData.shareAmount}
            onChange={(e) => setShareAmount(e.target.value)}
            className="border px-2 py-1 rounded"
          />

          <div className="text-sm font-semibold text-purple-800">
            Monthly Contribution
          </div>
          <input
            type="text"
            placeholder="Opening Balance"
            value={formData.savingAmount}
            onChange={(e) => setSavingAmount(e.target.value)}
            className="border px-2 py-1 rounded"
          />
          <input
            type="text"
            placeholder="Install/Contri Amount"
            value={formData.savingAmount}
            onChange={(e) => setSavingAmount(e.target.value)}
            className="border px-2 py-1 rounded"
          />

          <div className="text-sm font-semibold text-purple-800">
            COMPULSARY DEPOSIT
          </div>
          <input
            type="text"
            placeholder="Opening Balance"
            value={formData.deposit.opening}
            onChange={(e) => handleNestedChange('deposit', 'opening', e.target.value)}
            className="border px-2 py-1 rounded"
          />
          <input
            type="text"
            placeholder="Current Balance"
            value={formData.deposit.current}
            onChange={(e) => handleNestedChange('deposit', 'current', e.target.value)}
            className="border px-2 py-1 rounded"
          />

          <div className="text-sm font-semibold text-purple-800">
            LOAN
          </div>
          <input
            type="text"
            placeholder="Opening Balance"
            value={formData.loan.loan1.opening}
            onChange={(e) => 
              setFormData(prev => ({
                ...prev,
                loan: {
                  ...prev.loan,
                  loan1: { ...prev.loan.loan1, opening: e.target.value }
                }
              } as MemberBalanceData))
            }
            className="border px-2 py-1 rounded"
          />
          <input
            type="text"
            placeholder="Current Balance"
            value={formData.loan.loan1.current}
            onChange={(e) =>
              setFormData(prev => ({
                ...prev,
                loan: {
                  ...prev.loan,
                  loan1: { ...prev.loan.loan1, current: e.target.value }
                }
              } as MemberBalanceData))
            }
            className="border px-2 py-1 rounded"
          />
        </div>

        {/* Suspense Balance */}
        <div className="flex items-center mt-4">
          <label className="w-32 text-sm font-semibold text-purple-800">
            Suspense Balance
          </label>
          <input
            type="text"
            value={formData.suspense}
            onChange={(e) => setSuspense(e.target.value)}
            className="border px-2 py-1 rounded"
          />
        </div>

        {/* Empty table below */}
        <div className="mt-6 border rounded h-32 overflow-y-scroll">
          <table className="w-full text-sm">
            <thead>
              <tr>
                <th className="border px-2 py-1">Col 1</th>
                <th className="border px-2 py-1">Col 2</th>
                <th className="border px-2 py-1">Col 3</th>
                <th className="border px-2 py-1">Col 4</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="border px-2 py-1">-</td>
                <td className="border px-2 py-1">-</td>
                <td className="border px-2 py-1">-</td>
                <td className="border px-2 py-1">-</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ModifyMemberBalance;
