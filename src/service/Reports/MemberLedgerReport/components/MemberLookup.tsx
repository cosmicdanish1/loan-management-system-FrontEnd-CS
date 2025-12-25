// MemberLookup.tsx for Member Ledger Report
import React, { useState, useEffect } from 'react';
import { Search, User, X } from 'lucide-react';

interface Member {
  memberNo: string;
  name: string;
  basicPay: string;
  dateOfRetire: string;
  officeNo: string;
  address: string;
}

interface MemberLookupProps {
  onSelect?: (memberNo: string) => void;
  onClose?: () => void;
}

const MemberLookup: React.FC<MemberLookupProps> = ({ onSelect, onClose }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [members, setMembers] = useState<Member[]>([]);
  const [filteredMembers, setFilteredMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch members from API
  useEffect(() => {
    const fetchMembers = async () => {
      try {
        setLoading(true);
        setError(null);
        console.log('🔍 [MEMBER-LEDGER-LOOKUP] Fetching members...');

        const response = await fetch('http://localhost:3000/api/v1/members/lookup');
        if (response.ok) {
          const result = await response.json();
          console.log('📋 [MEMBER-LEDGER-LOOKUP] Fetched members:', result);

          // Handle wrapped response format: {success: true, data: [...]}
          let membersData = [];
          if (Array.isArray(result)) {
            // Direct array response
            membersData = result;
          } else if (result.data && Array.isArray(result.data)) {
            // Wrapped response with data property
            membersData = result.data;
          } else if (result.success && result.data && Array.isArray(result.data)) {
            // Success wrapper with data property
            membersData = result.data;
          } else {
            console.warn('⚠️ [MEMBER-LEDGER-LOOKUP] Unexpected API response format:', result);
            membersData = [];
          }

          // Map the response to the expected Member interface
          const mappedMembers = membersData.map((member: any) => ({
            memberNo: member.memberNo,
            name: member.memberName,
            basicPay: '0', // Will be fetched from member details if needed
            dateOfRetire: 'N/A',
            officeNo: member.officeNo?.toString() || '',
            address: 'N/A'
          }));

          setMembers(mappedMembers);
          setFilteredMembers(mappedMembers);
          console.log(`✅ [MEMBER-LEDGER-LOOKUP] Loaded ${mappedMembers.length} members`);
        } else {
          setError(`Server error: ${response.status} ${response.statusText}`);
        }
      } catch (error) {
        console.error('❌ [MEMBER-LEDGER-LOOKUP] Error fetching members:', error);
        setError(`Network error: ${(error as Error).message}`);
        setMembers([]);
        setFilteredMembers([]);
      } finally {
        setLoading(false);
      }
    };

    fetchMembers();
  }, []);

  useEffect(() => {
    if (searchTerm) {
      const filtered = members.filter(member =>
        member.memberNo.toLowerCase().includes(searchTerm.toLowerCase()) ||
        member.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        member.officeNo.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredMembers(filtered);
    } else {
      setFilteredMembers(members);
    }
  }, [searchTerm, members]);

  const handleSelect = (member: Member) => {
    console.log('✅ [MEMBER-LEDGER-LOOKUP] Member selected:', member);

    // Send member data to parent window via IPC
    if (window.electronAPI) {
      console.log('📤 [MEMBER-LEDGER-LOOKUP] Sending member-selected event via electronAPI.send...');
      window.electronAPI.send('member-selected', member);
      console.log('✅ [MEMBER-LEDGER-LOOKUP] Event sent!');
    } else {
      console.error('❌ [MEMBER-LEDGER-LOOKUP] window.electronAPI is missing!');
    }

    // Also call the callback if provided (for in-component usage)
    onSelect?.(member.memberNo);
    onClose?.();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      onClose?.();
    }
  };

  return (
    <div className="h-screen flex flex-col bg-slate-50" onKeyDown={handleKeyDown} tabIndex={0}>
      {/* Header */}
      <div className="bg-blue-600 text-white px-4 py-3 flex items-center justify-between shadow-md">
        <div className="flex items-center gap-2">
          <User className="w-5 h-5" />
          <h1 className="text-lg font-semibold">Member Lookup - Ledger Report</h1>
        </div>
        <button
          onClick={onClose}
          className="p-1 hover:bg-blue-700 rounded transition-colors"
          title="Close (Esc)"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Search Bar */}
      <div className="p-3 bg-white border-b border-slate-300 shadow-sm">
        <div className="flex items-center gap-2">
          <Search className="w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search by Member No, Name, or Office..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="flex-1 px-3 py-2 border border-slate-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
            autoFocus
          />
          {searchTerm && (
            <button
              onClick={() => setSearchTerm('')}
              className="p-1 hover:bg-gray-100 rounded"
              title="Clear search"
            >
              <X className="w-4 h-4 text-gray-400" />
            </button>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="flex-1 overflow-auto bg-white">
        {loading ? (
          <div className="flex flex-col items-center justify-center h-full gap-4">
            <div className="relative w-16 h-16">
              <div className="absolute top-0 left-0 w-full h-full border-4 border-blue-200 rounded-full"></div>
              <div className="absolute top-0 left-0 w-full h-full border-4 border-blue-600 rounded-full animate-spin border-t-transparent"></div>
            </div>
            <div className="text-slate-600 font-medium">Loading members...</div>
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center h-full gap-4">
            <div className="text-red-600 text-center">
              <div className="text-lg font-semibold mb-2">Error Loading Members</div>
              <div className="text-sm">{error}</div>
            </div>
            <button
              onClick={() => window.location.reload()}
              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
            >
              Retry
            </button>
          </div>
        ) : (
          <table className="w-full border-collapse text-sm">
            <thead className="sticky top-0 bg-slate-200 border-b-2 border-slate-400">
              <tr>
                <th className="px-3 py-2 text-left font-semibold border-r border-slate-300">Member No</th>
                <th className="px-3 py-2 text-left font-semibold border-r border-slate-300">Name</th>
                <th className="px-3 py-2 text-left font-semibold border-r border-slate-300">Basic Pay</th>
                <th className="px-3 py-2 text-left font-semibold border-r border-slate-300">Date Of Retire</th>
                <th className="px-3 py-2 text-left font-semibold border-r border-slate-300">Office No</th>
                <th className="px-3 py-2 text-left font-semibold">Address</th>
              </tr>
            </thead>
            <tbody>
              {filteredMembers.map((member, index) => (
                <tr
                  key={member.memberNo}
                  onClick={() => handleSelect(member)}
                  className={`cursor-pointer hover:bg-blue-600 hover:text-white transition-colors ${index % 2 === 0 ? 'bg-white' : 'bg-slate-50'
                    }`}
                >
                  <td className="px-3 py-2 border-r border-slate-300 font-mono font-semibold">
                    {member.memberNo}
                  </td>
                  <td className="px-3 py-2 border-r border-slate-300 font-medium">
                    {member.name}
                  </td>
                  <td className="px-3 py-2 border-r border-slate-300 text-right">
                    ₹{parseFloat(member.basicPay || '0').toLocaleString('en-IN')}
                  </td>
                  <td className="px-3 py-2 border-r border-slate-300">
                    {member.dateOfRetire || '-'}
                  </td>
                  <td className="px-3 py-2 border-r border-slate-300">
                    {member.officeNo}
                  </td>
                  <td className="px-3 py-2 truncate max-w-xs" title={member.address}>
                    {member.address}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Status Bar */}
      <div className="bg-slate-200 px-3 py-2 text-xs text-slate-700 border-t border-slate-300 flex items-center justify-between">
        <span>
          {filteredMembers.length} member(s) found
          {searchTerm && ` for "${searchTerm}"`}
        </span>
        <span className="text-slate-500">
          Click to select • Esc to close
        </span>
      </div>
    </div>
  );
};

export default MemberLookup;