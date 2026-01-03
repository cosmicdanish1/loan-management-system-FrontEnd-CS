import React, { useState, useEffect, useCallback } from 'react';
import { Search, User, FileText, Calendar, X, CreditCard, DollarSign, RefreshCw, Filter } from 'lucide-react';

// Debounce utility function
function debounce<T extends (...args: any[]) => any>(func: T, wait: number): T {
  let timeout: NodeJS.Timeout;
  return ((...args: any[]) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  }) as T;
}

interface SearchResult {
  id: string;
  type: 'member' | 'account' | 'transaction' | 'loan';
  title: string;
  subtitle: string;
  details: string;
  date?: string;
  relevance?: number;
}

const Find: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchType, setSearchType] = useState('all');
  const [isLoading, setIsLoading] = useState(false);
  const [results, setResults] = useState<SearchResult[]>([]);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [searchHistory, setSearchHistory] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);

  // Debounced search function
  const debouncedSearch = useCallback(
    debounce(async (query: string, type: string) => {
      if (!query.trim()) {
        setResults([]);
        return;
      }

      setIsLoading(true);
      setError(null);

      try {
        const searchUrl = `http://localhost:3001/api/v1/search/global?q=${encodeURIComponent(query)}&type=${type}&limit=50`;
        const response = await fetch(searchUrl);

        if (!response.ok) {
          const errorText = await response.text();
          throw new Error(`Search failed: ${response.status} - ${errorText}`);
        }

        const data = await response.json();
        
        // Handle nested response structure from TransformInterceptor
        const actualData = data.data?.data || data.data || [];

        if (data.success && data.data?.success !== false) {
          setResults(actualData);
          
          // Add to search history
          if (query.trim() && !searchHistory.includes(query.trim())) {
            const newHistory = [query.trim(), ...searchHistory.slice(0, 4)];
            setSearchHistory(newHistory);
            localStorage.setItem('searchHistory', JSON.stringify(newHistory));
          }
        } else {
          setError('Search failed. Please try again.');
          setResults([]);
        }
      } catch (error) {
        console.error('Search error:', error);
        setError(`Search failed: ${error.message}`);
        setResults([]);
      } finally {
        setIsLoading(false);
      }
    }, 300),
    [searchHistory]
  );

  // Real-time search as user types
  useEffect(() => {
    if (searchQuery.trim().length >= 2) {
      debouncedSearch(searchQuery, searchType);
    } else {
      setResults([]);
    }
  }, [searchQuery, searchType, debouncedSearch]);

  // Load search history on component mount
  useEffect(() => {
    const savedHistory = localStorage.getItem('searchHistory');
    if (savedHistory) {
      try {
        setSearchHistory(JSON.parse(savedHistory));
      } catch (error) {
        console.error('Error loading search history:', error);
      }
    }
  }, []);

  // Get search suggestions
  const getSuggestions = async (query: string) => {
    if (query.length < 2) {
      setSuggestions([]);
      return;
    }

    try {
      const suggestionsUrl = `http://localhost:3001/api/v1/search/suggestions?q=${encodeURIComponent(query)}&limit=5`;
      const response = await fetch(suggestionsUrl);

      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          setSuggestions(data.data || []);
        } else {
          setSuggestions([]);
        }
      } else {
        setSuggestions([]);
      }
    } catch (error) {
      console.error('Error getting suggestions:', error);
      setSuggestions([]);
    }
  };

  const handleSearch = () => {
    if (searchQuery.trim()) {
      debouncedSearch(searchQuery, searchType);
      setShowSuggestions(false);
    }
  };

  const clearSearch = () => {
    setSearchQuery('');
    setResults([]);
    setSearchType('all');
    setSuggestions([]);
    setShowSuggestions(false);
    setError(null);
  };

  const handleInputChange = (value: string) => {
    setSearchQuery(value);
    if (value.length >= 2) {
      getSuggestions(value);
      setShowSuggestions(true);
    } else {
      setSuggestions([]);
      setShowSuggestions(false);
    }
  };

  const selectSuggestion = (suggestion: string) => {
    setSearchQuery(suggestion);
    setShowSuggestions(false);
    debouncedSearch(suggestion, searchType);
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'member':
        return <User className="w-3 h-3 text-blue-600" />;
      case 'account':
        return <CreditCard className="w-3 h-3 text-green-600" />;
      case 'transaction':
        return <Calendar className="w-3 h-3 text-purple-600" />;
      case 'loan':
        return <DollarSign className="w-3 h-3 text-orange-600" />;
      default:
        return <Search className="w-3 h-3 text-gray-600" />;
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'member':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'account':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'transaction':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'loan':
        return 'bg-orange-100 text-orange-800 border-orange-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  return (
    <div className="h-screen bg-gradient-to-br from-blue-50 to-blue-100 flex flex-col overflow-hidden">
      {/* Enhanced Header */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-2 py-1.5 shadow-lg">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <div className="p-1 bg-white/20 rounded-md backdrop-blur-sm">
              <Search className="w-4 h-4 text-white" />
            </div>
            <div>
              <h1 className="text-sm font-bold text-white">Find & Search</h1>
              <p className="text-blue-100 text-xs hidden sm:block">Search members, accounts, transactions, and loans</p>
            </div>
          </div>
          <button
            onClick={clearSearch}
            className="px-2 py-1 bg-white/20 text-white rounded-md hover:bg-white/30 transition-all duration-200 backdrop-blur-sm flex items-center gap-1 text-xs"
          >
            <RefreshCw className="w-3 h-3" />
            Clear
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-hidden p-1.5">
        <div className="max-w-6xl mx-auto h-full">
          <div className="grid grid-cols-12 gap-1.5 h-full">
            
            {/* Left Panel - Search Controls */}
            <div className="col-span-12 lg:col-span-4 xl:col-span-3 space-y-1.5">
              
              {/* Search Input Section */}
              <div className="bg-white rounded-md shadow-md border border-blue-100 overflow-hidden">
                <div className="bg-gradient-to-r from-blue-500 to-blue-600 px-2 py-1.5">
                  <div className="flex items-center gap-1">
                    <Search className="w-3 h-3 text-white" />
                    <h2 className="text-white font-semibold text-xs">Search</h2>
                  </div>
                </div>
                
                <div className="p-2 space-y-1.5">
                  {/* Search Input */}
                  <div className="relative">
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => handleInputChange(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                      onFocus={() => suggestions.length > 0 && setShowSuggestions(true)}
                      onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
                      className="w-full px-2 py-1.5 pl-6 pr-6 border border-blue-200 rounded focus:ring-1 focus:ring-blue-500 focus:border-blue-500 text-xs transition-all"
                      placeholder="Search members, accounts, loans..."
                    />
                    <Search className="w-3 h-3 text-blue-400 absolute left-2 top-1/2 transform -translate-y-1/2" />
                    {searchQuery && (
                      <button
                        onClick={clearSearch}
                        className="absolute right-2 top-1/2 transform -translate-y-1/2 text-blue-400 hover:text-blue-600 transition-colors"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    )}
                    
                    {/* Search Suggestions */}
                    {showSuggestions && (suggestions.length > 0 || searchHistory.length > 0) && (
                      <div className="absolute top-full left-0 right-0 bg-white border border-blue-200 rounded-b shadow-lg z-10 max-h-32 overflow-y-auto">
                        {suggestions.length > 0 && (
                          <div>
                            <div className="px-2 py-1 text-xs font-medium text-blue-600 bg-blue-50">Suggestions</div>
                            {suggestions.map((suggestion, index) => (
                              <button
                                key={index}
                                onClick={() => selectSuggestion(suggestion)}
                                className="w-full text-left px-2 py-1 text-xs hover:bg-blue-50 border-b border-blue-100 last:border-b-0 transition-colors"
                              >
                                {suggestion}
                              </button>
                            ))}
                          </div>
                        )}
                        {searchHistory.length > 0 && (
                          <div>
                            <div className="px-2 py-1 text-xs font-medium text-blue-600 bg-blue-50">Recent</div>
                            {searchHistory.slice(0, 3).map((item, index) => (
                              <button
                                key={index}
                                onClick={() => selectSuggestion(item)}
                                className="w-full text-left px-2 py-1 text-xs hover:bg-blue-50 border-b border-blue-100 last:border-b-0 transition-colors"
                              >
                                {item}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Search Type Filter */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-2 xl:grid-cols-1 gap-1">
                    {[
                      { value: 'all', label: 'All', icon: Search },
                      { value: 'member', label: 'Members', icon: User },
                      { value: 'account', label: 'Accounts', icon: CreditCard },
                      { value: 'transaction', label: 'Transactions', icon: Calendar },
                      { value: 'loan', label: 'Loans', icon: DollarSign }
                    ].map((type) => (
                      <button
                        key={type.value}
                        onClick={() => setSearchType(type.value)}
                        className={`flex items-center gap-1.5 px-2 py-1 text-xs font-medium rounded transition-all ${
                          searchType === type.value
                            ? 'bg-blue-600 text-white shadow-md'
                            : 'bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200'
                        }`}
                      >
                        <type.icon className="w-3 h-3" />
                        {type.label}
                      </button>
                    ))}
                  </div>

                  {/* Search Status */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1">
                      {isLoading && (
                        <>
                          <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-blue-600"></div>
                          <span className="text-xs text-blue-600">Searching...</span>
                        </>
                      )}
                      {error && (
                        <span className="text-xs text-red-600">{error}</span>
                      )}
                      {!isLoading && !error && searchQuery.length >= 2 && (
                        <span className="text-xs text-blue-500">Real-time search</span>
                      )}
                    </div>
                    {searchQuery.trim() && (
                      <button
                        onClick={handleSearch}
                        className="px-2 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded text-xs transition-colors shadow-sm"
                      >
                        <Search className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Search Stats */}
              {results.length > 0 && (
                <div className="bg-white rounded-md shadow-md border border-blue-100 overflow-hidden">
                  <div className="bg-gradient-to-r from-blue-500 to-blue-600 px-2 py-1.5">
                    <div className="flex items-center gap-1">
                      <Filter className="w-3 h-3 text-white" />
                      <h2 className="text-white font-semibold text-xs">Results ({results.length})</h2>
                    </div>
                  </div>
                  <div className="p-2">
                    <div className="grid grid-cols-2 gap-1 text-xs">
                      {Object.entries(
                        results.reduce((acc, result) => {
                          acc[result.type] = (acc[result.type] || 0) + 1;
                          return acc;
                        }, {} as Record<string, number>)
                      ).map(([type, count]) => (
                        <div key={type} className="flex items-center gap-1">
                          {getTypeIcon(type)}
                          <span className="text-blue-700 capitalize">{type}s: {count}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Right Panel - Results */}
            <div className="col-span-12 lg:col-span-8 xl:col-span-9">
              <div className="bg-white rounded-md shadow-md border border-blue-100 h-full flex flex-col overflow-hidden">
                
                {/* Results Header */}
                <div className="bg-gradient-to-r from-blue-500 to-blue-600 px-2 py-1.5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1">
                      <FileText className="w-3 h-3 text-white" />
                      <h2 className="text-white font-semibold text-xs">
                        {results.length > 0 ? `Search Results (${results.length})` : 'Search Results'}
                      </h2>
                    </div>
                    {searchQuery && (
                      <span className="text-blue-100 text-xs">"{searchQuery}"</span>
                    )}
                  </div>
                </div>

                {/* Results Content */}
                <div className="flex-1 overflow-y-auto p-2">
                  {results.length > 0 ? (
                    <div className="space-y-1.5">
                      {results.map((result) => (
                        <div
                          key={result.id}
                          className="border border-blue-200 rounded-md p-2 hover:bg-blue-50 transition-all cursor-pointer shadow-sm hover:shadow-md"
                        >
                          <div className="flex items-start gap-2">
                            <div className="flex-shrink-0 mt-0.5">
                              {getTypeIcon(result.type)}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-1">
                                <h3 className="font-semibold text-blue-900 text-xs truncate">{result.title}</h3>
                                <span className={`px-1.5 py-0.5 rounded text-xs font-medium border ${getTypeColor(result.type)}`}>
                                  {result.type.charAt(0).toUpperCase() + result.type.slice(1)}
                                </span>
                              </div>
                              <p className="text-blue-700 text-xs mb-0.5 truncate font-medium">{result.subtitle}</p>
                              <p className="text-blue-600 text-xs truncate">{result.details}</p>
                              {result.date && (
                                <p className="text-blue-400 text-xs mt-1">📅 {result.date}</p>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : searchQuery && !isLoading ? (
                    <div className="flex flex-col items-center justify-center h-full text-center">
                      <div className="p-3 bg-gradient-to-br from-blue-100 to-blue-200 rounded-full mb-3">
                        <Search className="w-8 h-8 text-blue-600" />
                      </div>
                      <h3 className="text-blue-900 font-semibold text-sm mb-1">No Results Found</h3>
                      <p className="text-blue-600 text-xs mb-3">
                        No results for "{searchQuery}". Try different terms or filters.
                      </p>
                      <button
                        onClick={clearSearch}
                        className="px-3 py-1.5 bg-blue-600 text-white rounded-md text-xs hover:bg-blue-700 transition-colors"
                      >
                        Clear Search
                      </button>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center h-full text-center">
                      <div className="p-3 bg-gradient-to-br from-blue-100 to-blue-200 rounded-full mb-3">
                        <Search className="w-8 h-8 text-blue-600" />
                      </div>
                      <h3 className="text-blue-900 font-semibold text-sm mb-1">Ready to Search</h3>
                      <p className="text-blue-600 text-xs mb-3">
                        Enter at least 2 characters to start searching
                      </p>
                      <div className="grid grid-cols-2 gap-2 text-xs">
                        <div className="bg-blue-50 p-2 rounded border border-blue-200">
                          <strong className="text-blue-800">Search by:</strong>
                          <br />• Member name or number
                          <br />• Account details
                          <br />• Loan information
                        </div>
                        <div className="bg-blue-50 p-2 rounded border border-blue-200">
                          <strong className="text-blue-800">Features:</strong>
                          <br />• Real-time search
                          <br />• Smart suggestions
                          <br />• Search history
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Find;
