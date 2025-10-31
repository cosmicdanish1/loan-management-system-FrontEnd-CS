import React, { useState } from 'react';
import { Search, User, FileText, Calendar, X } from 'lucide-react';

interface SearchResult {
  id: string;
  type: 'member' | 'account' | 'transaction';
  title: string;
  subtitle: string;
  details: string;
  date?: string;
}

const Find: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchType, setSearchType] = useState('all');
  const [isLoading, setIsLoading] = useState(false);
  const [results, setResults] = useState<SearchResult[]>([]);


  const mockResults: SearchResult[] = [
    {
      id: '1',
      type: 'member',
      title: 'John Doe',
      subtitle: 'Member ID: M001',
      details: 'Active Member - Savings Account',
      date: '2023-01-15'
    },
    {
      id: '2',
      type: 'account',
      title: 'Savings Account - SA001',
      subtitle: 'Balance: ₹25,000.00',
      details: 'John Doe - Active',
      date: '2023-02-10'
    },
    {
      id: '3',
      type: 'transaction',
      title: 'Deposit Transaction',
      subtitle: 'Amount: ₹5,000.00',
      details: 'SA001 - Cash Deposit',
      date: '2023-03-05'
    }
  ];

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;

    setIsLoading(true);
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Filter mock results based on search query and type
      const filteredResults = mockResults.filter(result => {
        const matchesQuery = result.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          result.subtitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
          result.details.toLowerCase().includes(searchQuery.toLowerCase());

        const matchesType = searchType === 'all' || result.type === searchType;

        return matchesQuery && matchesType;
      });

      setResults(filteredResults);
    } catch (error) {
      console.error('Search failed:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const clearSearch = () => {
    setSearchQuery('');
    setResults([]);
    setSearchType('all');
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'member':
        return <User className="w-4 h-4 text-blue-600" />;
      case 'account':
        return <FileText className="w-4 h-4 text-green-600" />;
      case 'transaction':
        return <Calendar className="w-4 h-4 text-purple-600" />;
      default:
        return <Search className="w-4 h-4 text-gray-600" />;
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'member':
        return 'bg-blue-100 text-blue-800';
      case 'account':
        return 'bg-green-100 text-green-800';
      case 'transaction':
        return 'bg-purple-100 text-purple-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-slate-50 to-blue-100 p-6">
      <div className="max-w-6xl mx-auto">
        {/* Window Container */}
        <div className="bg-white rounded-lg shadow-xl border border-slate-300 overflow-hidden">

          {/* Title Bar */}
          <div className="bg-gradient-to-r from-blue-500 to-blue-600 px-6 py-4 border-b border-blue-700">
            <div className="flex items-center gap-3">
              <Search className="w-5 h-5 text-white" />
              <h1 className="text-white font-semibold text-lg tracking-wide">
                Find & Search
              </h1>
            </div>
          </div>

          {/* Main Content */}
          <div className="p-8 bg-gradient-to-b from-slate-50 to-white">

            {/* Search Section */}
            <div className="border-2 border-slate-300 rounded-lg p-6 mb-8 bg-white shadow-sm">
              <h2 className="text-slate-700 font-semibold text-base mb-6 border-b border-slate-200 pb-3">
                Search Criteria
              </h2>

              <div className="space-y-6">
                {/* Search Input */}
                <div className="flex items-center gap-4">
                  <label className="text-slate-700 font-medium text-sm min-w-[100px]">
                    Search Query
                  </label>
                  <div className="flex-1 relative">
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                      className="w-full px-4 py-3 pl-10 border-2 border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 text-sm"
                      placeholder="Enter member name, account number, or transaction details..."
                    />
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
                    {searchQuery && (
                      <button
                        onClick={clearSearch}
                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-slate-400 hover:text-slate-600"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Search Type Filter */}
                <div className="flex items-center gap-4">
                  <label className="text-slate-700 font-medium text-sm min-w-[100px]">
                    Search Type
                  </label>
                  <div className="flex gap-4">
                    <label className="flex items-center gap-2">
                      <input
                        type="radio"
                        name="searchType"
                        value="all"
                        checked={searchType === 'all'}
                        onChange={(e) => setSearchType(e.target.value)}
                        className="w-4 h-4 text-blue-600 border-slate-300 focus:ring-blue-500"
                      />
                      <span className="text-slate-700 text-sm">All</span>
                    </label>
                    <label className="flex items-center gap-2">
                      <input
                        type="radio"
                        name="searchType"
                        value="member"
                        checked={searchType === 'member'}
                        onChange={(e) => setSearchType(e.target.value)}
                        className="w-4 h-4 text-blue-600 border-slate-300 focus:ring-blue-500"
                      />
                      <span className="text-slate-700 text-sm">Members</span>
                    </label>
                    <label className="flex items-center gap-2">
                      <input
                        type="radio"
                        name="searchType"
                        value="account"
                        checked={searchType === 'account'}
                        onChange={(e) => setSearchType(e.target.value)}
                        className="w-4 h-4 text-blue-600 border-slate-300 focus:ring-blue-500"
                      />
                      <span className="text-slate-700 text-sm">Accounts</span>
                    </label>
                    <label className="flex items-center gap-2">
                      <input
                        type="radio"
                        name="searchType"
                        value="transaction"
                        checked={searchType === 'transaction'}
                        onChange={(e) => setSearchType(e.target.value)}
                        className="w-4 h-4 text-blue-600 border-slate-300 focus:ring-blue-500"
                      />
                      <span className="text-slate-700 text-sm">Transactions</span>
                    </label>
                  </div>
                </div>

                {/* Search Button */}
                <div className="flex justify-center">
                  <button
                    onClick={handleSearch}
                    disabled={!searchQuery.trim() || isLoading}
                    className="flex items-center gap-2 px-8 py-3 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 disabled:from-gray-400 disabled:to-gray-500 text-white font-medium rounded-lg shadow-md transition-all duration-200 disabled:cursor-not-allowed text-sm"
                  >
                    {isLoading ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                        Searching...
                      </>
                    ) : (
                      <>
                        <Search className="w-4 h-4" />
                        Search
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>

            {/* Results Section */}
            {results.length > 0 && (
              <div className="border-2 border-slate-300 rounded-lg p-6 bg-white shadow-sm">
                <h2 className="text-slate-700 font-semibold text-base mb-6 border-b border-slate-200 pb-3">
                  Search Results ({results.length} found)
                </h2>

                <div className="space-y-4">
                  {results.map((result) => (
                    <div
                      key={result.id}
                      className="border border-slate-200 rounded-lg p-4 hover:bg-slate-50 transition-colors duration-200 cursor-pointer"
                    >
                      <div className="flex items-start gap-4">
                        <div className="flex-shrink-0 mt-1">
                          {getTypeIcon(result.type)}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <h3 className="font-semibold text-slate-800">{result.title}</h3>
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${getTypeColor(result.type)}`}>
                              {result.type.charAt(0).toUpperCase() + result.type.slice(1)}
                            </span>
                          </div>
                          <p className="text-slate-600 text-sm mb-1">{result.subtitle}</p>
                          <p className="text-slate-500 text-sm">{result.details}</p>
                          {result.date && (
                            <p className="text-slate-400 text-xs mt-2">Date: {result.date}</p>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* No Results */}
            {searchQuery && results.length === 0 && !isLoading && (
              <div className="border-2 border-slate-300 rounded-lg p-8 bg-white shadow-sm text-center">
                <Search className="w-12 h-12 text-slate-400 mx-auto mb-4" />
                <h3 className="text-slate-600 font-medium mb-2">No Results Found</h3>
                <p className="text-slate-500 text-sm">
                  No results found for "{searchQuery}". Try adjusting your search terms or filters.
                </p>
              </div>
            )}

            {/* Help Section */}
            <div className="mt-8 p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <p className="text-blue-800 text-sm">
                <strong>Search Tips:</strong> Use member names, account numbers, or transaction details.
                Select a specific type to narrow your search results.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Find;
