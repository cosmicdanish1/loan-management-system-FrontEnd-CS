// MemberLookup.tsx for Member Balance
import React, { useState, useEffect } from 'react';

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
        
        // Use improved API with increased limit
        const url = new URL('http://localhost:3000/api/v1/members/lookup');
        url.searchParams.append('limit', '500'); // Increased limit
        
        console.log('🔍 [MEMBER-LOOKUP] Fetching members from:', url.toString());
        
        const response = await fetch(url.toString());
        if (response.ok) {
          const result = await response.json();
          console.log('✅ [MEMBER-LOOKUP] API Response:', result);
          
          // Handle both wrapped and direct array responses
          let membersData: any[] = [];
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
            console.warn('⚠️ Unexpected API response format:', result);
            membersData = [];
          }
          
          console.log('✅ [MEMBER-LOOKUP] Processed members:', membersData.length, 'results');
          
          // Map to expected interface for member balance
          const mappedMembers = membersData.map((member: any) => ({
            memberNo: member.memberNo,
            name: member.memberName,
            basicPay: '0', // Will be fetched separately when needed
            dateOfRetire: '', // Will be fetched separately when needed
            officeNo: member.officeNo?.toString() || '',
            address: member.officeName || ''
          }));
          
          setMembers(mappedMembers);
          setFilteredMembers(mappedMembers);
        } else {
          throw new Error(`Server error: ${response.status} ${response.statusText}`);
        }
      } catch (error) {
        console.error('❌ [MEMBER-LOOKUP] Error fetching members:', error);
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
    console.log('✅ [MEMBER-LOOKUP] Member selected:', member);

    // Save to localStorage for cross-window communication (WORKAROUND)
    localStorage.setItem('selected-member', JSON.stringify(member));
    console.log('💾 [MEMBER-LOOKUP] Saved member to localStorage');

    // Send member data to parent window via IPC
    if (window.electronAPI) {
      window.electronAPI.send('member-selected', member);
    }

    // Also call the callback if provided (for in-component usage)
    onSelect?.(member.memberNo);
    onClose?.();
  };

  return (
    <div className="h-screen flex flex-col bg-slate-50">
      {/* Title Bar */}
      <div className="bg-blue-600 text-white px-4 py-2 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-5 h-5 bg-white bg-opacity-20 rounded flex items-center justify-center">
            <span className="text-xs font-bold">👤</span>
          </div>
          <h1 className="font-semibold">Member Lookup</h1>
        </div>
        <button
          onClick={() => window.close()}
          className="text-white hover:bg-white hover:bg-opacity-20 rounded p-1"
        >
          ✕
        </button>
      </div>

      {/* Search Bar */}
      <div className="p-2 bg-white border-b border-slate-300">
        <input
          type="text"
          placeholder="Search by Member No, Name, or Office..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full px-3 py-1.5 border border-slate-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
          autoFocus
        />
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
          <div className="flex items-center justify-center h-full">
            <div className="text-red-600">{error}</div>
          </div>
        ) : (
          <table className="w-full border-collapse text-sm">
            <thead className="sticky top-0 bg-slate-200 border-b-2 border-slate-400">
              <tr>
                <th className="px-2 py-1.5 text-left font-semibold border-r border-slate-300">Member No</th>
                <th className="px-2 py-1.5 text-left font-semibold border-r border-slate-300">Name</th>
                <th className="px-2 py-1.5 text-left font-semibold border-r border-slate-300">Basic Pay</th>
                <th className="px-2 py-1.5 text-left font-semibold border-r border-slate-300">Date Of Retire</th>
                <th className="px-2 py-1.5 text-left font-semibold border-r border-slate-300">Office No</th>
                <th className="px-2 py-1.5 text-left font-semibold">Address</th>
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
                  <td className="px-2 py-1 border-r border-slate-300 font-mono font-semibold">{member.memberNo}</td>
                  <td className="px-2 py-1 border-r border-slate-300 font-medium">{member.name}</td>
                  <td className="px-2 py-1 border-r border-slate-300 text-right">₹{parseFloat(member.basicPay || '0').toLocaleString('en-IN')}</td>
                  <td className="px-2 py-1 border-r border-slate-300">{member.dateOfRetire}</td>
                  <td className="px-2 py-1 border-r border-slate-300">{member.officeNo}</td>
                  <td className="px-2 py-1">{member.address}</td>
                </tr>
              ))}</tbody>
          </table>
        )}
      </div>

      {/* Status Bar */}
      <div className="bg-slate-200 px-2 py-1 text-xs text-slate-700 border-t border-slate-300 flex items-center justify-between">
        <span>{filteredMembers.length} member(s) found</span>
        <span>Click to select member</span>
      </div>
    </div>
  );
};

export default MemberLookup;