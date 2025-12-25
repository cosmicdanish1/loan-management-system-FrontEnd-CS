// MemberLookup.tsx
import React, { useState, useEffect, useCallback } from 'react';

interface Member {
  memberNo: string;
  memberName: string;
  officeNo: number;
  wingNo: string;
  officeName: string;
}

interface MemberLookupProps {
  onSelect?: (memberNo: string) => void;
  onClose?: () => void;
}

const MemberLookup: React.FC<MemberLookupProps> = ({ onSelect, onClose }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [totalCount, setTotalCount] = useState(0);

  // Debounced search function
  const fetchMembers = useCallback(async (search: string = '') => {
    try {
      setLoading(true);
      setError(null);
      
      // Build URL with search parameter
      const url = new URL('http://localhost:3000/api/v1/members/lookup');
      if (search.trim()) {
        url.searchParams.append('search', search.trim());
      }
      url.searchParams.append('limit', '500'); // Increased limit
      
      console.log('🔍 Fetching members from:', url.toString());
      
      const response = await fetch(url.toString());
      if (response.ok) {
        const result = await response.json();
        console.log('✅ API Response:', result);
        
        // Handle both wrapped and direct array responses
        let membersData: Member[] = [];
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
        
        console.log('✅ Processed members:', membersData.length, 'results');
        setMembers(membersData);
        setTotalCount(membersData.length);
      } else {
        throw new Error(`Server error: ${response.status} ${response.statusText}`);
      }
    } catch (error) {
      console.error('❌ Error fetching members:', error);
      setError(`Network error: ${(error as Error).message}`);
      setMembers([]);
      setTotalCount(0);
    } finally {
      setLoading(false);
    }
  }, []);

  // Initial load
  useEffect(() => {
    fetchMembers();
  }, [fetchMembers]);

  // Debounced search
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      fetchMembers(searchTerm);
    }, 300); // 300ms debounce

    return () => clearTimeout(timeoutId);
  }, [searchTerm, fetchMembers]);

  const handleSelect = (member: Member) => {
    console.log('✅ [MEMBER-LOOKUP] Member selected:', member);
    console.log('🔍 [MEMBER-LOOKUP] Checking electronAPI availability...');

    // Send member data to parent window via IPC
    if (window.electronAPI) {
      console.log('📤 [MEMBER-LOOKUP] Sending member-selected event via electronAPI.send...');
      window.electronAPI.send('member-selected', member);
      console.log('✅ [MEMBER-LOOKUP] Event sent!');
    } else {
      console.error('❌ [MEMBER-LOOKUP] window.electronAPI is missing!');
    }

    // Also call the callback if provided (for in-component usage)
    onSelect?.(member.memberNo);
    onClose?.();
  };

  return (
    <div className="h-screen flex flex-col bg-slate-50">
      {/* Header */}
      <div className="bg-blue-600 text-white p-2 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="bg-white text-blue-600 rounded-full w-6 h-6 flex items-center justify-center">
            <span className="text-xs font-bold">👤</span>
          </div>
          <h1 className="font-semibold">Member Lookup</h1>
        </div>
        <button
          onClick={onClose}
          className="text-white hover:bg-blue-700 rounded px-2 py-1 text-sm"
        >
          ✕
        </button>
      </div>

      {/* Search Bar */}
      <div className="p-3 bg-white border-b border-slate-300">
        <div className="relative">
          <input
            type="text"
            placeholder="Search by Member No, Name, or Office..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full px-3 py-2 border border-slate-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm pl-8"
            autoFocus
          />
          <div className="absolute left-2 top-2.5 text-slate-400">
            🔍
          </div>
          {loading && (
            <div className="absolute right-2 top-2.5">
              <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
            </div>
          )}
        </div>
        {searchTerm && (
          <div className="mt-2 text-xs text-slate-600">
            Searching for: "{searchTerm}"
          </div>
        )}
      </div>

      {/* Table */}
      <div className="flex-1 overflow-auto bg-white">
        {error ? (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <div className="text-red-600 text-lg mb-2">❌</div>
              <div className="text-red-600 font-medium">Error Loading Members</div>
              <div className="text-slate-600 text-sm mt-1">{error}</div>
              <button
                onClick={() => fetchMembers(searchTerm)}
                className="mt-3 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 text-sm"
              >
                Retry
              </button>
            </div>
          </div>
        ) : members.length === 0 && !loading ? (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <div className="text-slate-400 text-4xl mb-2">👤</div>
              <div className="text-slate-600 font-medium">No Members Found</div>
              <div className="text-slate-500 text-sm mt-1">
                {searchTerm ? `No results for "${searchTerm}"` : 'No members available'}
              </div>
            </div>
          </div>
        ) : (
          <table className="w-full border-collapse text-sm">
            <thead className="sticky top-0 bg-slate-200 border-b-2 border-slate-400">
              <tr>
                <th className="px-3 py-2 text-left font-semibold border-r border-slate-300">Member No</th>
                <th className="px-3 py-2 text-left font-semibold border-r border-slate-300">Name</th>
                <th className="px-3 py-2 text-left font-semibold border-r border-slate-300">Office No</th>
                <th className="px-3 py-2 text-left font-semibold border-r border-slate-300">Wing No</th>
                <th className="px-3 py-2 text-left font-semibold">Office Name</th>
              </tr>
            </thead>
            <tbody>
              {members.map((member, index) => (
                <tr
                  key={`${member.memberNo}-${index}`}
                  onClick={() => handleSelect(member)}
                  className={`cursor-pointer hover:bg-blue-600 hover:text-white transition-colors ${
                    index % 2 === 0 ? 'bg-white' : 'bg-slate-50'
                  }`}
                >
                  <td className="px-3 py-2 border-r border-slate-300 font-mono">{member.memberNo}</td>
                  <td className="px-3 py-2 border-r border-slate-300 font-medium">{member.memberName}</td>
                  <td className="px-3 py-2 border-r border-slate-300 text-center">{member.officeNo}</td>
                  <td className="px-3 py-2 border-r border-slate-300 text-center">{member.wingNo}</td>
                  <td className="px-3 py-2">{member.officeName}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Status Bar */}
      <div className="bg-slate-200 px-3 py-2 text-xs text-slate-700 border-t border-slate-300 flex justify-between items-center">
        <span>
          {loading ? 'Loading...' : `${members.length} member(s) found`}
          {members.length >= 500 && !searchTerm && (
            <span className="text-orange-600 ml-2">
              (Showing first 500 results - use search to narrow down)
            </span>
          )}
        </span>
        <span className="text-slate-500">
          Double-click to select • ESC to close
        </span>
      </div>
    </div>
  );
};

export default MemberLookup;
