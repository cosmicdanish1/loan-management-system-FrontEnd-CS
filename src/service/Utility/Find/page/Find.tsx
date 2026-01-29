import React, { useState, useEffect, useCallback } from 'react';
import {
  Search,
  User,
  FileText,
  Calendar,
  X,
  CreditCard,
  DollarSign,
  RefreshCw,
  Filter,
  Package,
  Clock,
  ArrowRight,
  Info,
  Database,
  ShieldCheck,
  Building2,
  Settings
} from 'lucide-react';
import { ConfigProvider, Spin, message, Empty } from 'antd';
import { motion, AnimatePresence } from 'framer-motion';
import { API_BASE_URL } from '../../../../services/apiVersionConfig';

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
        const searchUrl = `${API_BASE_URL}/search/global?q=${encodeURIComponent(query)}&type=${type}&limit=50`;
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
      } catch (error: any) {
        console.error('Search error:', error);
        setError(`Search failed: ${error.message || 'Unknown error'}`);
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
      const suggestionsUrl = `${API_BASE_URL}/search/suggestions?q=${encodeURIComponent(query)}&limit=5`;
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
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: '#4f46e5',
          borderRadius: 12,
        },
      }}
    >
      <div className="h-screen flex flex-col bg-slate-50 font-sans selection:bg-indigo-100 overflow-hidden">
        <Spin spinning={isLoading} tip="Searching..." size="large">

          {/* Header */}
          <div className="bg-white border-b border-slate-200 px-4 py-2.5 flex items-center justify-between z-10 shadow-sm shrink-0">
            <div className="flex items-center gap-3">
              <div className="bg-indigo-600 p-2 rounded-xl text-white shadow-lg shadow-indigo-100 ring-2 ring-indigo-50">
                <Search size={18} />
              </div>
              <div>
                <h1 className="text-sm font-black text-slate-800 tracking-tight leading-none uppercase text-nowrap">Global Find & Resource Explorer</h1>
                <div className="flex items-center gap-1.5 mt-1 text-[9px] font-bold text-slate-400 uppercase tracking-widest leading-none">
                  <Database size={10} className="text-indigo-500" /> System-Wide Data Discovery
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={clearSearch}
                className="h-9 px-4 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl text-[10px] font-black transition-all flex items-center gap-2 transform active:scale-95 uppercase tracking-widest"
              >
                <RefreshCw size={14} />
                Clear Discovery
              </button>
            </div>
          </div>

          {/* Main Content Area */}
          <div className="flex-1 overflow-hidden relative p-4 lg:p-6">
            <div className="max-w-7xl mx-auto h-full grid grid-cols-12 gap-6">

              {/* Sidebar - Search Controls */}
              <div className="col-span-12 lg:col-span-4 xl:col-span-3 space-y-4 overflow-y-auto scrollbar-hide pr-2">

                {/* Search Engine Card */}
                <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden hover:border-indigo-300 transition-all shadow-sm">
                  <div className="bg-slate-50 border-b border-slate-100 px-3 py-2 flex items-center gap-2">
                    <Search size={12} className="text-indigo-500" />
                    <h3 className="text-[10px] font-black text-slate-700 tracking-widest uppercase">Search Engine</h3>
                  </div>
                  <div className="p-4 space-y-4">
                    <div className="relative">
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => handleInputChange(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                        onFocus={() => suggestions.length > 0 && setShowSuggestions(true)}
                        className="w-full h-10 pl-10 pr-10 bg-slate-50 border border-slate-100 rounded-xl text-xs font-bold text-slate-700 outline-none focus:bg-white focus:border-indigo-500 transition-all shadow-inner tracking-tight"
                        placeholder="ENTRY POINT (NAME / ID / REF)..."
                      />
                      <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />

                      <AnimatePresence>
                        {searchQuery && (
                          <motion.button
                            initial={{ opacity: 0, scale: 0.5 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.5 }}
                            onClick={clearSearch}
                            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-300 hover:text-red-500 transition-colors"
                          >
                            <X size={14} />
                          </motion.button>
                        )}
                      </AnimatePresence>

                      {/* Floating Suggestions */}
                      <AnimatePresence>
                        {showSuggestions && (suggestions.length > 0 || searchHistory.length > 0) && (
                          <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: 10 }}
                            className="absolute top-full left-0 right-0 mt-2 bg-white border border-slate-200 rounded-2xl shadow-2xl z-[100] overflow-hidden backdrop-blur-md bg-white/95"
                          >
                            {suggestions.length > 0 && (
                              <div className="p-1">
                                <div className="px-3 py-2 text-[9px] font-black text-indigo-500 uppercase tracking-widest border-b border-slate-50">Smart Suggestions</div>
                                {suggestions.map((suggestion, index) => (
                                  <button
                                    key={`sug-${index}`}
                                    onClick={() => selectSuggestion(suggestion)}
                                    className="w-full text-left px-3 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50 hover:text-indigo-600 transition-all rounded-xl mt-1 flex items-center justify-between group"
                                  >
                                    {suggestion}
                                    <ArrowRight size={12} className="opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all text-indigo-400" />
                                  </button>
                                ))}
                              </div>
                            )}
                            {searchHistory.length > 0 && (
                              <div className="p-1 border-t border-slate-50">
                                <div className="px-3 py-2 text-[9px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                                  <Clock size={10} /> Recent Queries
                                </div>
                                {searchHistory.slice(0, 3).map((item, index) => (
                                  <button
                                    key={`hist-${index}`}
                                    onClick={() => selectSuggestion(item)}
                                    className="w-full text-left px-3 py-2 text-xs font-bold text-slate-500 hover:bg-slate-50 rounded-xl flex items-center gap-2 transition-all"
                                  >
                                    <Search size={10} className="text-slate-300" />
                                    {item}
                                  </button>
                                ))}
                              </div>
                            )}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>

                    <div className="grid grid-cols-1 gap-1.5">
                      {[
                        { value: 'all', label: 'Universal Scope', icon: Package },
                        { value: 'member', label: 'Member Registry', icon: User },
                        { value: 'account', label: 'Financial Accounts', icon: CreditCard },
                        { value: 'transaction', label: 'Ledger Entries', icon: Calendar },
                        { value: 'loan', label: 'Loan Portfolio', icon: DollarSign }
                      ].map((type) => (
                        <button
                          key={type.value}
                          onClick={() => setSearchType(type.value)}
                          className={`flex items-center justify-between px-3 py-2.5 rounded-xl text-[11px] font-black transition-all transform active:scale-[0.98] ${searchType === type.value
                            ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-100'
                            : 'bg-slate-50 text-slate-500 border border-slate-100 hover:bg-white hover:border-indigo-200'
                            }`}
                        >
                          <div className="flex items-center gap-3">
                            <type.icon size={14} className={searchType === type.value ? 'text-white' : 'text-indigo-500'} />
                            <span className="uppercase tracking-widest">{type.label}</span>
                          </div>
                          {searchType === type.value && <motion.div layoutId="searchTypeActive" className="w-1.5 h-1.5 bg-white rounded-full" />}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Discovery Intelligence Card */}
                {results.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="bg-indigo-900 border border-indigo-950 rounded-2xl overflow-hidden shadow-xl ring-4 ring-indigo-50/50"
                  >
                    <div className="bg-white/10 px-3 py-2 flex items-center gap-2 border-b border-white/5">
                      <Filter size={12} className="text-indigo-300" />
                      <h3 className="text-[10px] font-black text-indigo-100 tracking-widest uppercase">Discovery Metrics</h3>
                    </div>
                    <div className="p-4 space-y-3">
                      <div className="flex items-center justify-between pb-2 border-b border-white/5">
                        <span className="text-[10px] font-bold text-indigo-300 uppercase">Total findings</span>
                        <span className="text-xs font-black text-white">{results.length} UNITS</span>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        {Object.entries(
                          results.reduce((acc, result) => {
                            acc[result.type] = (acc[result.type] || 0) + 1;
                            return acc;
                          }, {} as Record<string, number>)
                        ).map(([type, count]) => (
                          <div key={type} className="bg-white/5 p-2 rounded-xl border border-white/5 group hover:bg-white/10 transition-all">
                            <div className="flex items-center gap-2 mb-1 opacity-60">
                              {getTypeIcon(type)}
                              <span className="text-[8px] font-black text-white uppercase tracking-tighter">{type}S</span>
                            </div>
                            <span className="text-xs font-black text-white">{count}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* Info Advisory */}
                <div className="bg-indigo-50 border border-indigo-100 rounded-2xl p-4 flex items-start gap-3 shadow-sm">
                  <Info size={14} className="text-indigo-600 mt-0.5" />
                  <p className="text-[10px] text-indigo-900 font-bold leading-relaxed uppercase tracking-tight">
                    Results are retrieved from live system clusters. Use specific identifiers for optimized discovery accuracy.
                  </p>
                </div>
              </div>

              {/* Main Workspace - Search Results */}
              <div className="col-span-12 lg:col-span-8 xl:col-span-9 bg-white rounded-[2rem] border border-slate-200 shadow-xl overflow-hidden flex flex-col relative">

                <div className="bg-slate-900 px-6 py-4 flex items-center justify-between border-b border-slate-800">
                  <div className="flex items-center gap-3">
                    <FileText className="w-4 h-4 text-indigo-400" />
                    <div>
                      <h2 className="text-[11px] font-black text-white tracking-widest uppercase leading-none">Resource Output Container</h2>
                      {searchQuery && (
                        <p className="text-[9px] font-bold text-indigo-300 uppercase tracking-widest mt-1 italic">Filtering by: "{searchQuery}"</p>
                      )}
                    </div>
                  </div>
                  <div className="text-[9px] font-black text-slate-500 uppercase tracking-widest bg-white/5 px-3 py-1 rounded-full border border-white/5">
                    Real-time Synchronization
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto p-6 scrollbar-hide">
                  <AnimatePresence mode="wait">
                    {results.length > 0 ? (
                      <motion.div
                        key="results-grid"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="grid grid-cols-1 md:grid-cols-2 gap-4"
                      >
                        {results.map((result, index) => (
                          <motion.div
                            key={result.id + index}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.05 }}
                            className="group bg-white border border-slate-100 rounded-2xl p-4 hover:border-indigo-400 hover:shadow-xl hover:shadow-indigo-50 transition-all cursor-pointer relative overflow-hidden"
                          >
                            <div className={`absolute top-0 right-0 w-24 h-24 -mr-8 -mt-8 rounded-full opacity-[0.03] group-hover:opacity-[0.08] transition-all bg-indigo-600 scale-150 rotate-45 flex items-end justify-start p-4`}>
                              {getTypeIcon(result.type)}
                            </div>

                            <div className="flex items-start gap-4">
                              <div className="shrink-0">
                                <div className={`p-2.5 rounded-xl border flex items-center justify-center transition-colors ${getTypeColor(result.type)}`}>
                                  {getTypeIcon(result.type)}
                                </div>
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                                  <h3 className="font-black text-slate-800 text-xs truncate max-w-[200px] uppercase tracking-tight">{result.title}</h3>
                                  <span className={`text-[8px] font-black px-2 py-0.5 rounded-full border uppercase tracking-widest ${getTypeColor(result.type)}`}>
                                    {result.type}
                                  </span>
                                </div>
                                <p className="text-slate-500 text-[11px] font-bold mb-1 truncate">{result.subtitle}</p>
                                <div className="bg-slate-50 p-2 rounded-lg border border-slate-100/50">
                                  <p className="text-slate-400 text-[10px] font-medium leading-relaxed italic line-clamp-2">"{result.details}"</p>
                                </div>
                                {result.date && (
                                  <div className="flex items-center gap-1.5 mt-3 text-[9px] font-black text-indigo-400 uppercase tracking-widest">
                                    <Clock size={10} /> {result.date}
                                  </div>
                                )}
                              </div>
                              <div className="shrink-0 self-center opacity-0 group-hover:opacity-100 translate-x-4 group-hover:translate-x-0 transition-all">
                                <div className="p-2 bg-indigo-50 rounded-full text-indigo-600">
                                  <ArrowRight size={16} />
                                </div>
                              </div>
                            </div>
                          </motion.div>
                        ))}
                      </motion.div>
                    ) : searchQuery && !isLoading ? (
                      <motion.div
                        key="no-results"
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="h-full flex flex-col items-center justify-center text-center p-12"
                      >
                        <div className="relative mb-6">
                          <div className="absolute inset-0 bg-indigo-600 blur-3xl opacity-10 animate-pulse rounded-full" />
                          <div className="bg-white p-6 rounded-[2.5rem] shadow-2xl relative border border-slate-100">
                            <Search className="w-12 h-12 text-slate-200" />
                            <X className="w-5 h-5 text-red-400 absolute bottom-2 right-2" />
                          </div>
                        </div>
                        <h3 className="text-lg font-black text-slate-800 uppercase tracking-tighter mb-2">Zero Matches Found</h3>
                        <p className="text-[11px] text-slate-400 font-bold uppercase tracking-widest max-w-xs leading-relaxed">
                          The query "{searchQuery}" yielded no system resonance. Try broader parameters or check your syntax.
                        </p>
                        <button
                          onClick={clearSearch}
                          className="mt-8 px-6 py-2.5 bg-indigo-600 text-white rounded-xl text-[10px] font-black uppercase tracking-widest shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all active:scale-95"
                        >
                          Reset Discovery
                        </button>
                      </motion.div>
                    ) : (
                      <motion.div
                        key="ready-state"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="h-full flex flex-col items-center justify-center text-center p-12"
                      >
                        <motion.div
                          animate={{ rotate: [0, 5, -5, 0], scale: [1, 1.02, 1] }}
                          transition={{ repeat: Infinity, duration: 8 }}
                          className="mb-8 p-10 bg-slate-50 rounded-[3rem] border border-slate-100 relative"
                        >
                          <Search className="w-24 h-24 text-slate-200" />
                          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
                            <Database className="w-10 h-10 text-indigo-200 opacity-50" />
                          </div>
                        </motion.div>
                        <h3 className="text-xl font-black text-slate-800 uppercase tracking-[0.2em] mb-3">Initialize Discovery</h3>
                        <p className="text-[11px] text-slate-400 font-black uppercase tracking-widest max-w-md leading-relaxed">
                          Universal resource index is standing by. <br />Enter <span className="text-indigo-600">minimum 2 characters</span> to broadcast your query to the global ledger.
                        </p>

                        <div className="grid grid-cols-2 gap-4 mt-12 max-w-xl w-full">
                          <div className="bg-slate-50 p-4 rounded-3xl border border-slate-100 text-left hover:border-indigo-200 transition-all group">
                            <div className="bg-white w-8 h-8 rounded-xl flex items-center justify-center mb-3 shadow-sm group-hover:bg-indigo-600 group-hover:text-white transition-all text-indigo-500">
                              <ShieldCheck size={16} />
                            </div>
                            <h4 className="text-[10px] font-black text-slate-800 uppercase tracking-widest mb-1">Index Domains</h4>
                            <p className="text-[9px] text-slate-500 font-bold uppercase tracking-tight">Members, Ledger Accounts, Transaction Nodes, & Loan Instruments.</p>
                          </div>
                          <div className="bg-slate-50 p-4 rounded-3xl border border-slate-100 text-left hover:border-indigo-200 transition-all group">
                            <div className="bg-white w-8 h-8 rounded-xl flex items-center justify-center mb-3 shadow-sm group-hover:bg-indigo-600 group-hover:text-white transition-all text-indigo-500">
                              <Settings size={16} />
                            </div>
                            <h4 className="text-[10px] font-black text-slate-800 uppercase tracking-widest mb-1">Discovery Logic</h4>
                            <p className="text-[9px] text-slate-500 font-bold uppercase tracking-tight">Fuzzy matching, cross-domain queries, and real-time indexing.</p>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Fixed Workspace Footer */}
                <div className="px-6 py-4 bg-white/80 backdrop-blur-md border-t border-slate-100 flex items-center justify-between z-20 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
                  <div className="flex items-center gap-4 text-[9px] font-black text-slate-400 uppercase tracking-widest">
                    <span className="flex items-center gap-1.5"><div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" /> Global Indexer Online</span>
                    <div className="w-px h-3 bg-slate-200" />
                    <span>Latency: <span className="text-slate-800">Dynamic</span></span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="text-[9px] font-black text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-full border border-indigo-100">
                      INDEX_V8.4.2
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Spin>

        <style>{`
          .scrollbar-hide::-webkit-scrollbar {
            display: none;
          }
          .scrollbar-hide {
            -ms-overflow-style: none;
            scrollbar-width: none;
          }
          @keyframes pulse-slow {
            0%, 100% { opacity: 0.1; }
            50% { opacity: 0.2; }
          }
        `}</style>
      </div>
    </ConfigProvider>
  );
};

export default Find;
