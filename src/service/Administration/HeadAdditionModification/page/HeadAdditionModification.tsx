import React, { useCallback, useEffect, useState } from 'react';
import type { IAccountingInterfaceProps } from '../interface/interfaces';
import type { AccountEntry, CompanyInfo } from '../type/types';
import { useAccountEntries, useAccountCalculations } from '../hook/seAccountEntries';

// Define the structure for totals
interface AccountTotals {
  totalDebit: number;
  totalCredit: number;
  totalBalance: number;
}

// Helper function to format numbers with 2 decimal places
const formatNumber = (num: number): string => {
  return num.toFixed(2);
};

const HeadAdditionModification: React.FC<IAccountingInterfaceProps> = ({
  companyInfo,
  initialEntries = [],
  onEntryAdd,
  onEntryDelete,
  onEntryModify,
  readOnly = false,
  showDemoControls = true,
}) => {
  const {
    entries,
    selectedEntry,
    isLoading,
    error,
    addEntry,
    deleteEntry,
    modifyEntry,
    selectEntry,
    clearEntries,
  } = useAccountEntries(initialEntries || []);

  const { calculateTotals, calculateBalance } = useAccountCalculations();
  
  // Initialize with default entries if none provided
  useEffect(() => {
    if ((!initialEntries || initialEntries.length === 0) && entries.length === 0) {
      // Add some default entries if needed
      const defaultEntry: AccountEntry = {
        code: '1001',
        headName: 'Cash in Hand',
        opening: 0,
        debit: 0,
        credit: 0,
        balance: 0
      };
      addEntry(defaultEntry);
    }
  }, [initialEntries, entries.length, addEntry]);

  const defaultCompanyInfo: CompanyInfo = {
    name: "Espat Karmchari Co-Operative Credit Society Limited.",
    address: "Avenue A,Sahakari Sadan,Sector-6, At Post:Bhilai Nagar",
    sector: "Sector-6",
    postOffice: "Bhilai Nagar",
    district: "DURG",
    pincode: "490006"
  };

  const company = companyInfo || defaultCompanyInfo;
  
  // Calculate totals using a memoized value
  const totals = React.useMemo(() => {
    if (entries.length === 0) {
      return { totalDebit: 0, totalCredit: 0, totalBalance: 0 };
    }
    return calculateTotals(entries);
  }, [entries]);
  
  const { totalDebit, totalCredit, totalBalance } = totals;

  const handleAddEntry = useCallback((entry: Omit<AccountEntry, 'balance'>) => {
    const newEntry: AccountEntry = {
      code: entry.code,
      headName: entry.headName,
      opening: Number(entry.opening) || 0,
      debit: Number(entry.debit) || 0,
      credit: Number(entry.credit) || 0,
      balance: calculateBalance(
        Number(entry.opening) || 0,
        Number(entry.debit) || 0,
        Number(entry.credit) || 0
      )
    };
    addEntry(newEntry);
    if (onEntryAdd) {
      onEntryAdd(newEntry);
    }
  }, [addEntry, onEntryAdd, calculateBalance]);

  const handleDeleteEntry = useCallback((index: number) => {
    if (index >= 0 && index < entries.length) {
      const entryToDelete = entries[index];
      deleteEntry(index);
      if (onEntryDelete) {
        onEntryDelete(index);
      }
    }
  }, [deleteEntry, onEntryDelete, entries]);

  const handleModifyEntry = useCallback((index: number, entry: Partial<Omit<AccountEntry, 'balance'>>) => {
    try {
      // Skip if index is out of bounds or entries is empty
      if (index < 0 || index >= entries.length || !entries[index]) {
        console.warn('Index out of bounds');
        return;
      }
      
      const currentEntry = entries[index];
      if (!currentEntry) {
        console.warn('No entry found at index', index);
        return;
      }
      
      // Create a safe entry with default values from currentEntry
      const safeEntry = {
        code: currentEntry.code,
        headName: currentEntry.headName,
        opening: currentEntry.opening,
        debit: currentEntry.debit,
        credit: currentEntry.credit,
        ...entry
      };
      
      const updatedEntry: AccountEntry = {
        code: String(safeEntry.code || ''),
        headName: String(safeEntry.headName || ''),
        opening: Number(safeEntry.opening) || 0,
        debit: Number(safeEntry.debit) || 0,
        credit: Number(safeEntry.credit) || 0,
        balance: calculateBalance(
          Number(safeEntry.opening) || 0,
          Number(safeEntry.debit) || 0,
          Number(safeEntry.credit) || 0
        )
      };
      
      modifyEntry(index, updatedEntry);
      if (onEntryModify) {
        onEntryModify(index, updatedEntry);
      }
    } catch (error) {
      console.error('Error modifying entry:', error);
    }
  }, [entries, modifyEntry, onEntryModify, calculateBalance]);


  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [formData, setFormData] = useState<Omit<AccountEntry, 'balance'>>({ 
    code: '', 
    headName: '', 
    opening: 0, 
    debit: 0, 
    credit: 0 
  });

  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'code' || name === 'headName' ? value : Number(value) || 0
    }));
  }, []);

  const handleSubmit = useCallback((e: React.FormEvent) => {
    e.preventDefault();
    if (editingIndex !== null) {
      handleModifyEntry(editingIndex, formData);
      setEditingIndex(null);
    } else {
      handleAddEntry(formData);
    }
    setFormData({ code: '', headName: '', opening: 0, debit: 0, credit: 0 });
  }, [editingIndex, formData, handleAddEntry, handleModifyEntry]);

  const handleEdit = useCallback((index: number) => {
    const entry = entries[index];
    if (entry) {
      const { balance: _, ...entryData } = entry;
      setFormData(entryData);
      setEditingIndex(index);
    }
  }, [entries]);

  const handleCancel = useCallback(() => {
    setEditingIndex(null);
    setFormData({ code: '', headName: '', opening: 0, debit: 0, credit: 0 });
  }, []);

  const handleBuildTree = useCallback(() => {
    console.log('Build Tree clicked - implementing tree structure');
    // Implement tree building logic here
    // This will build a hierarchical tree structure from the flat entries
    const buildTree = (items: AccountEntry[]): Array<{code: string, headName: string, children: AccountEntry[]}> => {
      // Group entries by their parent code (first 3 digits)
      const tree: Record<string, any> = {};
      
      items.forEach(entry => {
        const parentCode = entry.code.substring(0, 3);
        if (!tree[parentCode]) {
          tree[parentCode] = {
            code: parentCode,
            headName: `Group ${parentCode}`,
            children: []
          };
        }
        tree[parentCode].children.push(entry);
      });
      
      return Object.values(tree);
    };
    
    const treeData = buildTree(entries);
    console.log('Tree structure:', treeData);
    return treeData;
  }, [entries]);

{/* Error Display */}
{error && (
<div className="bg-red-100 border border-red-400 text-red-700 px-4 py-2 text-sm">
Error: {error}
</div>
)}

{/* Loading Indicator */}
{isLoading && (
<div className="bg-yellow-100 border border-yellow-400 text-yellow-700 px-4 py-2 text-sm">
Loading...
</div>
)}

{/* Table Header */}
<div className="bg-gray-200 border-b border-gray-400">
<div className="grid grid-cols-5 gap-px bg-gray-400">
<div className="bg-gray-200 px-3 py-2 text-sm font-semibold text-gray-800 border-r border-gray-400">
Code - HeadName
</div>
<div className="bg-gray-200 px-3 py-2 text-sm font-semibold text-gray-800 text-center border-r border-gray-400">
Opening
</div>
<div className="bg-gray-200 px-3 py-2 text-sm font-semibold text-gray-800 text-center border-r border-gray-400">
Debit
</div>
<div className="bg-gray-200 px-3 py-2 text-sm font-semibold text-gray-800 text-center border-r border-gray-400">
Credit
</div>
<div className="bg-gray-200 px-3 py-2 text-sm font-semibold text-gray-800 text-center">
Balance
</div>
</div>
</div>

  return (
    <div className="min-h-screen bg-gray-100 p-4">
      {/* Main Window Frame */}
      <div className="bg-white border-2 border-gray-400 rounded-sm shadow-lg overflow-hidden">
        {/* Title Bar */}
        <div className="bg-blue-600 text-white px-4 py-2 text-sm font-semibold border-b border-gray-400 flex justify-between items-center">
          <span>HEAD ADDITION / DELETION / MODIFICATION</span>
          <div className="flex space-x-2">
            <button 
              onClick={clearEntries}
              className="px-2 py-1 bg-red-500 text-white text-xs rounded hover:bg-red-600"
              disabled={entries.length === 0}
              type="button"
            >
              Clear All
            </button>
            <button 
              onClick={handleBuildTree}
              className="px-2 py-1 bg-green-500 text-white text-xs rounded hover:bg-green-600"
              disabled={entries.length === 0}
              type="button"
            >
              Build Tree
            </button>
          </div>
        </div>

        {/* Company Information Header */}
        <div className="bg-gray-100 p-4 border-b-2 border-gray-400">
          <div className="text-center">
            <h2 className="text-lg font-bold text-gray-800 mb-1">
              {company.name}
            </h2>
            <p className="text-sm text-gray-700">
              {company.address},Dist-{company.district}-{company.pincode}
            </p>
          </div>
        </div>

        {/* Error Display */}
        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-2 text-sm">
            Error: {error}
          </div>
        )}

        {/* Loading Indicator */}
        {isLoading && (
          <div className="bg-yellow-100 border border-yellow-400 text-yellow-700 px-4 py-2 text-sm">
            Loading...
          </div>
        )}

        {/* Table Header */}
        <div className="bg-gray-200 border-b border-gray-400">
          <div className="grid grid-cols-5 gap-px bg-gray-400">
            <div className="bg-gray-200 px-3 py-2 text-sm font-semibold text-gray-800 border-r border-gray-400">
              Code - HeadName
            </div>
            <div className="bg-gray-200 px-3 py-2 text-sm font-semibold text-gray-800 text-center border-r border-gray-400">
              Opening
            </div>
            <div className="bg-gray-200 px-3 py-2 text-sm font-semibold text-gray-800 text-center border-r border-gray-400">
              Debit
            </div>
            <div className="bg-gray-200 px-3 py-2 text-sm font-semibold text-gray-800 text-center border-r border-gray-400">
              Credit
            </div>
            <div className="bg-gray-200 px-3 py-2 text-sm font-semibold text-gray-800 text-center">
              Balance
            </div>
          </div>
        </div>

        {/* Data Area */}
        <div className="bg-gray-100 min-h-96">
          {entries.length === 0 ? (
            <div className="text-gray-500 text-center py-8 text-sm">
              No entries added yet. Use the controls to add account entries.
            </div>
          ) : (
            <>
              {/* Data Rows */}
              <div className="p-2 space-y-1">
                {entries.map((entry, index) => (
                  <div 
                    key={index} 
                    className={`grid grid-cols-5 gap-px border border-gray-400 cursor-pointer hover:bg-blue-50 ${
                      selectedEntry === entry ? 'bg-blue-100' : 'bg-gray-300'
                    }`}
                    onClick={() => selectEntry(entry)}
                  >
                    <div className="bg-white px-3 py-2 text-sm">
                      {entry.code} - {entry.headName}
                    </div>
                    <div className="bg-white px-3 py-2 text-sm text-right">
                      {entry.opening.toFixed(2)}
                    </div>
                    <div className="bg-white px-3 py-2 text-sm text-right">
                      {entry.debit.toFixed(2)}
                    </div>
                    <div className="bg-white px-3 py-2 text-sm text-right">
                      {entry.credit.toFixed(2)}
                    </div>
                    <div className="bg-white px-3 py-2 text-sm text-right">
                      {entry.balance.toFixed(2)}
                    </div>
                  </div>
                ))}
              </div>

              {/* Totals Row */}
              {entries.length > 0 && (
                <div className="border-t-2 border-gray-500 bg-gray-200">
                  <div className="grid grid-cols-5 gap-px bg-gray-400">
                    <div className="bg-gray-200 px-3 py-2 text-sm font-bold text-gray-800">
                      TOTAL
                    </div>
                    <div className="bg-gray-200 px-3 py-2 text-sm font-bold text-gray-800 text-right">
                      {formatNumber(totalBalance + totalCredit - totalDebit)}
                    </div>
                    <div className="bg-gray-200 px-3 py-2 text-sm font-bold text-gray-800 text-right">
                      {formatNumber(totalDebit)}
                    </div>
                    <div className="bg-gray-200 px-3 py-2 text-sm font-bold text-gray-800 text-right">
                      {formatNumber(totalCredit)}
                    </div>
                    <div className="bg-gray-200 px-3 py-2 text-sm font-bold text-gray-800 text-right">
                      {formatNumber(totalBalance)}
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Status Bar */}
        <div className="bg-gray-300 border-t-2 border-gray-400 px-4 py-2 text-xs text-gray-600 flex justify-between">
          <span>Ready | Entries: {entries.length}</span>
          {selectedEntry && (
            <span>Selected: {selectedEntry.code} - {selectedEntry.headName}</span>
          )}
        </div>
      </div>

      {/* Demo Controls */}
      {showDemoControls && !readOnly && (
        <div className="mt-4 p-4 bg-white border border-gray-300 rounded shadow">
          <h3 className="text-sm font-semibold mb-3">Demo Controls:</h3>
          <div className="flex flex-wrap gap-2">
            <button 
              onClick={() => handleAddEntry({
                code: `${1001 + entries.length}`,
                headName: `Account ${entries.length + 1}`,
                opening: Math.random() * 10000,
                debit: Math.random() * 5000,
                credit: Math.random() * 2000
              })}
              className="bg-blue-500 text-white px-3 py-1 text-sm rounded hover:bg-blue-600 disabled:opacity-50"
              disabled={isLoading}
            >
              Add Random Entry
            </button>
            
            <button 
              onClick={() => handleAddEntry({
                code: "1001",
                headName: "Cash Account",
                opening: 10000.00,
                debit: 5000.00,
                credit: 2000.00
              })}
              className="bg-green-500 text-white px-3 py-1 text-sm rounded hover:bg-green-600 disabled:opacity-50"
              disabled={isLoading}
            >
              Add Cash Account
            </button>

            <button 
              onClick={() => handleDeleteEntry(entries.length - 1)}
              className="bg-red-500 text-white px-3 py-1 text-sm rounded hover:bg-red-600 disabled:opacity-50"
              disabled={entries.length === 0 || isLoading}
            >
              Remove Last Entry
            </button>

            <button 
              onClick={clearEntries}
              className="bg-orange-500 text-white px-3 py-1 text-sm rounded hover:bg-orange-600 disabled:opacity-50"
              disabled={entries.length === 0 || isLoading}
            >
              Clear All
            </button>

            {selectedEntry && (
              <button 
                onClick={() => {
                  const index = entries.indexOf(selectedEntry);
                  if (index !== -1) {
                    handleModifyEntry(index, {
                      ...selectedEntry,
                      headName: selectedEntry.headName + " (Modified)",
                    });
                  }
                }}
                className="bg-purple-500 text-white px-3 py-1 text-sm rounded hover:bg-purple-600 disabled:opacity-50"
                disabled={isLoading}
              >
                Modify Selected
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default HeadAdditionModification;
