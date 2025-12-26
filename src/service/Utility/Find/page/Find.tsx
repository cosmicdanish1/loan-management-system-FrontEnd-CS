import React, { useState, useEffect, useCallback } from 'react';
import { Search, User, FileText, Calendar, X, CreditCard, DollarSign } from 'lucide-react';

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

  // Debug: Log when results state changes
  useEffect(() => {
    console.log(`🔍 [FRONTEND] Results state changed:`, results);
    console.log(`🔍 [FRONTEND] Results length:`, results.length);
    if (results.length > 0) {
      console.log(`🔍 [FRONTEND] First result:`, results[0]);
    }
  }, [results]);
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
        console.log(`🔍 [FRONTEND] Starting search`);
        console.log(`🔍 [FRONTEND] Query: "${query}"`);
        console.log(`🔍 [FRONTEND] Type: ${type}`);
        
        const searchUrl = `http://localhost:3001/api/v1/search/global?q=${encodeURIComponent(query)}&type=${type}&limit=50`;
        console.log(`🔍 [FRONTEND] Search URL: ${searchUrl}`);
        
        const response = await fetch(searchUrl);
        
        console.log(`🔍 [FRONTEND] Response status: ${response.status}`);
        console.log(`🔍 [FRONTEND] Response ok: ${response.ok}`);

        if (!response.ok) {
          const errorText = await response.text();
          console.error(`❌ [FRONTEND] HTTP Error: ${response.status} - ${errorText}`);
          throw new Error(`Search failed: ${response.status} - ${errorText}`);
        }

        const data = await response.json();
        console.log(`✅ [FRONTEND] Raw response:`, response);
        console.log(`✅ [FRONTEND] Response data:`, data);
        console.log(`✅ [FRONTEND] Data type:`, typeof data);
        console.log(`✅ [FRONTEND] Data keys:`, Object.keys(data));
        console.log(`✅ [FRONTEND] Success: ${data.success}`);
        console.log(`✅ [FRONTEND] Nested data:`, data.data);
        console.log(`✅ [FRONTEND] Nested data type:`, typeof data.data);
        
        // Handle nested response structure from TransformInterceptor
        const actualData = data.data?.data || data.data || [];
        console.log(`✅ [FRONTEND] Actual results:`, actualData);
        console.log(`✅ [FRONTEND] Results count: ${actualData.length}`);

        if (data.success && data.data?.success !== false) {
          console.log(`✅ [FRONTEND] Setting ${actualData.length} results`);
          console.log(`✅ [FRONTEND] Full results array:`, actualData);
          
          if (actualData.length > 0) {
            console.log(`✅ [FRONTEND] Sample results:`, actualData.slice(0, 2).map((r: any) => ({
              id: r.id,
              type: r.type,
              title: r.title
            })));
          }
          
          console.log(`✅ [FRONTEND] About to call setResults with:`, actualData);
          setResults(actualData);
          console.log(`✅ [FRONTEND] setResults called, current results state should be updated`);
          
          // Add to search history
          if (query.trim() && !searchHistory.includes(query.trim())) {
            const newHistory = [query.trim(), ...searchHistory.slice(0, 4)];
            setSearchHistory(newHistory);
            localStorage.setItem('searchHistory', JSON.stringify(newHistory));
            console.log(`✅ [FRONTEND] Updated search history:`, newHistory);
          }
        } else {
          console.error(`❌ [FRONTEND] API returned success: false`);
          setError('Search failed. Please try again.');
          setResults([]);
        }
      } catch (error) {
        console.error('❌ [FRONTEND] Search error:', error);
        console.error('❌ [FRONTEND] Error type:', error.constructor.name);
        console.error('❌ [FRONTEND] Error message:', error.message);
        console.error('❌ [FRONTEND] Error stack:', error.stack);
        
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
      console.log(`🔍 [SUGGESTIONS] Query too short: "${query}"`);
      setSuggestions([]);
      return;
    }

    try {
      console.log(`🔍 [SUGGESTIONS] Getting suggestions for: "${query}"`);
      
      const suggestionsUrl = `http://localhost:3001/api/v1/search/suggestions?q=${encodeURIComponent(query)}&limit=5`;
      console.log(`🔍 [SUGGESTIONS] URL: ${suggestionsUrl}`);
      
      const response = await fetch(suggestionsUrl);
      
      console.log(`🔍 [SUGGESTIONS] Response status: ${response.status}`);

      if (response.ok) {
        const data = await response.json();
        console.log(`✅ [SUGGESTIONS] Response data:`, data);
        
        if (data.success) {
          const suggestions = data.data || [];
          console.log(`✅ [SUGGESTIONS] Setting ${suggestions.length} suggestions:`, suggestions);
          setSuggestions(suggestions);
        } else {
          console.error(`❌ [SUGGESTIONS] API returned success: false`);
          setSuggestions([]);
        }
      } else {
        const errorText = await response.text();
        console.error(`❌ [SUGGESTIONS] HTTP Error: ${response.status} - ${errorText}`);
        setSuggestions([]);
      }
    } catch (error) {
      console.error('❌ [SUGGESTIONS] Error getting suggestions:', error);
      console.error('❌ [SUGGESTIONS] Error details:', {
        message: error.message,
        query,
        stack: error.stack
      });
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
        return 'bg-blue-100 text-blue-800';
      case 'account':
        return 'bg-green-100 text-green-800';
      case 'transaction':
        return 'bg-purple-100 text-purple-800';
      case 'loan':
        return 'bg-orange-100 text-orange-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="h-screen bg-white flex flex-col">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 p-2 sm:p-3">
        <div className="flex items-center gap-2 mb-1">
          <Search className="w-4 h-4 sm:w-5 sm:h-5 text-blue-600" />
          <h1 className="text-sm sm:text-lg font-bold text-gray-900">Find & Search</h1>
        </div>
        <p className="text-xs text-gray-600 hidden sm:block">Search members, accounts, transactions, and loans</p>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-auto p-1 sm:p-2 bg-gray-50">
        <div className="max-w-5xl mx-auto">

        {/* Search Section */}
        <div className="bg-white rounded shadow-sm p-2 mb-2">
          <h2 className="text-xs font-semibold text-gray-900 mb-2">Search</h2>

          <div className="space-y-2">
            {/* Search Input */}
            <div className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => handleInputChange(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                onFocus={() => suggestions.length > 0 && setShowSuggestions(true)}
                onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
                className="w-full px-2 py-1.5 pl-7 pr-7 border border-gray-300 rounded focus:ring-1 focus:ring-blue-500 focus:border-transparent text-sm"
                placeholder="Search members, accounts, transactions, loans..."
              />
              <Search className="w-3 h-3 text-gray-400 absolute left-2 top-1/2 transform -translate-y-1/2" />
              {searchQuery && (
                <button
                  onClick={clearSearch}
                  className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
              
              {/* Search Suggestions */}
              {showSuggestions && (suggestions.length > 0 || searchHistory.length > 0) && (
                <div className="absolute top-full left-0 right-0 bg-white border border-gray-300 rounded-b shadow-lg z-10 max-h-40 overflow-y-auto">
                  {suggestions.length > 0 && (
                    <div>
                      <div className="px-2 py-1 text-xs font-medium text-gray-500 bg-gray-50">Suggestions</div>
                      {suggestions.map((suggestion, index) => (
                        <button
                          key={index}
                          onClick={() => selectSuggestion(suggestion)}
                          className="w-full text-left px-2 py-1 text-xs hover:bg-gray-50 border-b border-gray-100 last:border-b-0"
                        >
                          {suggestion}
                        </button>
                      ))}
                    </div>
                  )}
                  {searchHistory.length > 0 && (
                    <div>
                      <div className="px-2 py-1 text-xs font-medium text-gray-500 bg-gray-50">Recent</div>
                      {searchHistory.slice(0, 3).map((item, index) => (
                        <button
                          key={index}
                          onClick={() => selectSuggestion(item)}
                          className="w-full text-left px-2 py-1 text-xs hover:bg-gray-50 border-b border-gray-100 last:border-b-0"
                        >
                          {item}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Search Type Filter - Compact Tabs */}
            <div className="flex border border-gray-200 rounded overflow-hidden">
              {[
                { value: 'all', label: 'All' },
                { value: 'member', label: 'Members' },
                { value: 'account', label: 'Accounts' },
                { value: 'transaction', label: 'Transactions' },
                { value: 'loan', label: 'Loans' }
              ].map((type) => (
                <button
                  key={type.value}
                  onClick={() => setSearchType(type.value)}
                  className={`flex-1 px-2 py-1 text-xs font-medium transition-colors ${
                    searchType === type.value
                      ? 'bg-blue-600 text-white'
                      : 'bg-white text-gray-700 hover:bg-gray-50'
                  }`}
                >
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
                    <span className="text-xs text-gray-600">Searching...</span>
                  </>
                )}
                {error && (
                  <span className="text-xs text-red-600">{error}</span>
                )}
                {!isLoading && !error && searchQuery.length >= 2 && (
                  <span className="text-xs text-gray-500">Real-time search active</span>
                )}
              </div>
              {searchQuery.trim() && (
                <button
                  onClick={handleSearch}
                  className="px-2 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded text-xs"
                >
                  <Search className="w-3 h-3" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Debug Info */}
        <div className="bg-yellow-50 border border-yellow-200 rounded p-2 mb-2 text-xs">
          <strong>Debug:</strong> Results length: {results.length} | 
          Search query: "{searchQuery}" | 
          Loading: {isLoading ? 'Yes' : 'No'} | 
          Error: {error || 'None'}
          <br />
          <button 
            onClick={() => {
              console.log('🧪 [TEST] Manual API test starting...');
              fetch('http://localhost:3001/api/v1/search/global?q=61007893&type=all&limit=50')
                .then(r => {
                  console.log('🧪 [TEST] Response:', r);
                  return r.json();
                })
                .then(d => {
                  console.log('🧪 [TEST] Data:', d);
                  alert(`API Test: ${d.success ? 'SUCCESS' : 'FAILED'} - Found ${d.data?.length || 0} results`);
                })
                .catch(e => {
                  console.error('🧪 [TEST] Error:', e);
                  alert(`API Test FAILED: ${e.message}`);
                });
            }}
            className="ml-2 px-2 py-1 bg-blue-500 text-white rounded text-xs"
          >
            Test API
          </button>
        </div>

        {/* Results Section */}
        {results.length > 0 && (
          <div className="bg-white rounded shadow-sm p-2">
            <h2 className="text-xs font-semibold text-gray-900 mb-2">
              Results ({results.length})
            </h2>

            <div className="space-y-1 max-h-96 overflow-y-auto">
              {results.map((result) => (
                <div
                  key={result.id}
                  className="border border-gray-200 rounded p-2 hover:bg-gray-50 transition-colors cursor-pointer"
                >
                  <div className="flex items-start gap-2">
                    <div className="flex-shrink-0 mt-0.5">
                      {getTypeIcon(result.type)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-semibold text-gray-800 text-sm truncate">{result.title}</h3>
                        <span className={`px-1.5 py-0.5 rounded text-xs font-medium ${getTypeColor(result.type)}`}>
                          {result.type.charAt(0).toUpperCase() + result.type.slice(1)}
                        </span>
                      </div>
                      <p className="text-gray-600 text-xs mb-0.5 truncate">{result.subtitle}</p>
                      <p className="text-gray-500 text-xs truncate">{result.details}</p>
                      {result.date && (
                        <p className="text-gray-400 text-xs mt-1">{result.date}</p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Force Show Results for Debug */}
        {results.length > 0 && (
          <div className="bg-green-50 border border-green-200 rounded p-2 mb-2">
            <h3 className="text-xs font-semibold text-green-900 mb-1">
              Force Debug Results ({results.length})
            </h3>
            <div className="space-y-1 max-h-40 overflow-y-auto">
              {results.map((result, index) => (
                <div key={result.id} className="text-xs bg-white p-1 rounded border">
                  <strong>{result.type}:</strong> {result.title} - {result.subtitle}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* No Results */}
        {searchQuery && results.length === 0 && !isLoading && (
          <div className="bg-white rounded shadow-sm p-3 text-center">
            <Search className="w-8 h-8 text-gray-400 mx-auto mb-2" />
            <h3 className="text-gray-600 font-medium text-sm mb-1">No Results Found</h3>
            <p className="text-gray-500 text-xs">
              No results for "{searchQuery}". Try different terms.
            </p>
          </div>
        )}

        {/* Help Section */}
        <div className="bg-blue-50 border border-blue-200 rounded p-2 mt-2">
          <p className="text-blue-800 text-xs">
            <strong>Tips:</strong> Search by name, number, or details. Use filters to narrow results.
          </p>
        </div>
        </div>
      </div>
    </div>
  );
};

export default Find;
