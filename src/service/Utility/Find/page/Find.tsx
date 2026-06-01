import React, { useState, useCallback, useMemo } from 'react';
import {
  Search,
  User,
  FileText,
  X,
  RefreshCw
} from 'lucide-react';
import { ConfigProvider, Spin } from 'antd';
import { useSelector } from 'react-redux';
import { RootState } from '../../../../store';
import { API_BASE_URL, getApiBaseUrl } from '../../../../services/apiVersionConfig';

interface SearchResult {
  id: string;
  memberNo?: string;
  name?: string;
  wing?: string;
  division?: string;
  accountNo?: string;
  srNo?: string;
  type: 'member' | 'account' | 'transaction' | 'loan';
  title: string;
  subtitle: string;
  details: string;
}

const Find: React.FC = () => {
  const theme = useSelector((state: RootState) => state.theme);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchType, setSearchType] = useState('memberNo');
  const [isLoading, setIsLoading] = useState(false);
  const [results, setResults] = useState<SearchResult[]>([]);
  const [error, setError] = useState<string | null>(null);

  // Search function
  const performSearch = useCallback(async () => {
    if (!searchQuery.trim()) {
      setResults([]);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      // Get token from localStorage
      const token = localStorage.getItem('accessToken');
      
      // Map frontend search types to backend types
      const typeMapping: Record<string, string> = {
        'memberNo': 'member',
        'memberName': 'member',
        'accountNo': 'account',
        'headCode': 'all',
        'headName': 'all'
      };
      
      const backendType = typeMapping[searchType] || 'all';
      
      // Use correct parameter name 'q' instead of 'query'
      const searchUrl = `${await getApiBaseUrl()}/search/global?q=${encodeURIComponent(searchQuery)}&type=${backendType}&limit=100`;
      const response = await fetch(searchUrl, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error(`Search failed: ${response.status}`);
      }

      const data = await response.json();
      
      // Handle the response structure
      let actualData = [];
      if (data.success && data.data) {
        // Check if data.data is an array or has nested structure
        if (Array.isArray(data.data)) {
          actualData = data.data;
        } else if (data.data.data && Array.isArray(data.data.data)) {
          actualData = data.data.data;
        } else if (data.data.members && Array.isArray(data.data.members)) {
          actualData = data.data.members;
        }
      }

      setResults(actualData);
      
      if (actualData.length === 0) {
        setError('No results found for your search.');
      }
    } catch (error: any) {
      setError(`Search failed: ${error.message || 'Unknown error'}`);
      setResults([]);
    } finally {
      setIsLoading(false);
    }
  }, [searchQuery, searchType]);

  const handleSearch = useCallback(() => {
    if (searchQuery.trim()) {
      performSearch();
    }
  }, [searchQuery, performSearch]);

  const clearSearch = useCallback(() => {
    setSearchQuery('');
    setResults([]);
    setSearchType('memberNo');
    setError(null);
  }, []);

  const handleKeyPress = useCallback((e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  }, [handleSearch]);

  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: theme.accentColor,
          borderRadius: theme.cornerRadius,
        },
      }}
    >
      <div className="h-screen flex flex-col bg-gray-50 overflow-hidden">
        <Spin spinning={isLoading} tip="Searching...">

          {/* Header */}
          <div className="px-4 py-2 shadow-sm transition-colors duration-300" style={{ backgroundColor: 'var(--accent-color)' }}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Search className="w-4 h-4 text-white" />
                <h1 className="text-sm font-semibold text-white">Find</h1>
              </div>
              <button
                onClick={clearSearch}
                className="px-3 py-1 bg-white/20 hover:bg-white/30 text-white rounded text-xs font-medium transition-all flex items-center gap-1.5"
                style={{ borderRadius: 'var(--corner-radius)' }}
              >
                <RefreshCw size={12} />
                Clear
              </button>
            </div>
          </div>

          {/* Error Alert */}
          {error && (
            <div className="bg-red-50 border-l-4 border-red-400 p-2 mx-4 mt-2">
              <p className="text-xs text-red-700">{error}</p>
            </div>
          )}

          {/* Main Content */}
          <div className="flex-1 p-4 overflow-y-auto">
            <div className="max-w-6xl mx-auto">
              
              {/* Search Panel */}
              <div className="bg-white border shadow-sm mb-4" style={{ borderRadius: 'var(--corner-radius)' }}>
                <div className="px-4 py-2 border-b" style={{ backgroundColor: 'var(--accent-soft)' }}>
                  <h2 className="text-xs font-semibold" style={{ color: 'var(--accent-color)' }}>Search</h2>
                </div>
                
                <div className="p-4 space-y-3">
                  {/* Search Type Radio Buttons */}
                  <div className="space-y-2">
                    <label className="text-xs font-medium text-gray-600">Find What:</label>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                      {[
                        { value: 'memberNo', label: 'Member No' },
                        { value: 'accountNo', label: 'A/C Number' },
                        { value: 'memberName', label: 'Member Name' },
                        { value: 'headCode', label: 'Head Code' },
                        { value: 'headName', label: 'Head Name' }
                      ].map((option) => (
                        <label
                          key={option.value}
                          className="flex items-center gap-2 cursor-pointer p-2 rounded border hover:bg-gray-50 transition-colors"
                          style={{ borderColor: searchType === option.value ? 'var(--accent-color)' : '#e5e7eb' }}
                        >
                          <input
                            type="radio"
                            name="searchType"
                            value={option.value}
                            checked={searchType === option.value}
                            onChange={(e) => setSearchType(e.target.value)}
                            className="w-3 h-3"
                            style={{ accentColor: 'var(--accent-color)' }}
                          />
                          <span className="text-xs font-medium text-gray-700">{option.label}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* Search Input */}
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      onKeyPress={handleKeyPress}
                      placeholder="Enter search term..."
                      className="flex-1 px-3 py-2 border rounded text-sm focus:ring-2 focus:border-transparent outline-none"
                      style={{ 
                        borderRadius: 'var(--corner-radius)'
                      }}
                    />
                    <button
                      onClick={handleSearch}
                      disabled={!searchQuery.trim()}
                      className="px-4 py-2 text-white rounded text-sm font-medium hover:opacity-90 disabled:opacity-50 transition-all flex items-center gap-2"
                      style={{ 
                        backgroundColor: 'var(--accent-color)',
                        borderRadius: 'var(--corner-radius)'
                      }}
                    >
                      <Search size={14} />
                      Find
                    </button>
                  </div>
                </div>
              </div>

              {/* Results Table */}
              {results.length > 0 && (
                <div className="bg-white border shadow-sm" style={{ borderRadius: 'var(--corner-radius)' }}>
                  <div className="px-4 py-2 border-b flex items-center justify-between" style={{ backgroundColor: 'var(--accent-soft)' }}>
                    <h2 className="text-xs font-semibold" style={{ color: 'var(--accent-color)' }}>
                      Results ({results.length})
                    </h2>
                  </div>
                  
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs">
                      <thead className="bg-gray-50 border-b">
                        <tr>
                          <th className="px-3 py-2 text-left font-semibold text-gray-700">MB No</th>
                          <th className="px-3 py-2 text-left font-semibold text-gray-700">Name</th>
                          <th className="px-3 py-2 text-left font-semibold text-gray-700">Wing</th>
                          <th className="px-3 py-2 text-left font-semibold text-gray-700">Division</th>
                          <th className="px-3 py-2 text-left font-semibold text-gray-700">A/C No</th>
                          <th className="px-3 py-2 text-left font-semibold text-gray-700">SR No</th>
                        </tr>
                      </thead>
                      <tbody>
                        {results.map((result, index) => (
                          <tr 
                            key={result.id + index}
                            className="border-b hover:bg-gray-50 cursor-pointer transition-colors"
                          >
                            <td className="px-3 py-2 font-medium text-gray-900">{result.memberNo || '-'}</td>
                            <td className="px-3 py-2 text-gray-700">{result.name || result.title}</td>
                            <td className="px-3 py-2 text-gray-600">{result.wing || '-'}</td>
                            <td className="px-3 py-2 text-gray-600">{result.division || '-'}</td>
                            <td className="px-3 py-2 text-gray-600">{result.accountNo || '-'}</td>
                            <td className="px-3 py-2 text-gray-600">{result.srNo || '-'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Empty State */}
              {!results.length && !isLoading && searchQuery && (
                <div className="bg-white border shadow-sm p-8 text-center" style={{ borderRadius: 'var(--corner-radius)' }}>
                  <Search className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                  <h3 className="text-sm font-semibold text-gray-700 mb-1">No Results Found</h3>
                  <p className="text-xs text-gray-500">Try adjusting your search criteria</p>
                </div>
              )}

              {/* Initial State */}
              {!results.length && !searchQuery && !isLoading && (
                <div className="bg-white border shadow-sm p-8 text-center" style={{ borderRadius: 'var(--corner-radius)' }}>
                  <FileText className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                  <h3 className="text-sm font-semibold text-gray-700 mb-1">Ready to Search</h3>
                  <p className="text-xs text-gray-500">Select a search type and enter your query</p>
                </div>
              )}
            </div>
          </div>
        </Spin>
      </div>
    </ConfigProvider>
  );
};

export default Find;
