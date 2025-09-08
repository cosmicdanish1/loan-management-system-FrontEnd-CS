import React from 'react';
import { Save, X, Edit, Trash2, Plus, Printer, FileText, Search } from 'lucide-react';
import useTransactionTable from '../hooks/useTransactionTable';
import { TransactionRecord } from '../interfaces';

// Main Component
const PassTransactions: React.FC = () => {
  const { state, actions, filteredRecords } = useTransactionTable();

  const handleCellEdit = (recordId: string, field: keyof TransactionRecord, value: string) => {
    actions.updateRecord(recordId, { [field]: value });
  };

  const handleHeaderClick = (column: keyof TransactionRecord) => {
    actions.sortBy(column);
  };

  const getSortIcon = (column: keyof TransactionRecord) => {
    if (state.sortColumn !== column) return null;
    return state.sortDirection === 'asc' ? '▲' : '▼';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-100 via-green-50 to-purple-100 p-4">
      <div className="max-w-full mx-auto">
        {/* Main Window */}
        <div className="bg-gradient-to-b from-slate-300 to-slate-400 rounded-lg shadow-2xl border-2 border-slate-500">
          
          {/* Toolbar */}
          <div className="bg-gradient-to-b from-slate-200 to-slate-300 px-4 py-2 border-b border-slate-400 rounded-t-lg">
            <div className="flex items-center space-x-2">
              <button 
                onClick={actions.saveData}
                className="flex items-center space-x-1 px-3 py-1 bg-slate-400 border border-slate-500 rounded-sm hover:bg-slate-500 text-slate-800"
                title="Save"
              >
                <Save className="w-4 h-4" />
                <span className="text-sm">Save</span>
              </button>
              
              <div className="w-px h-6 bg-slate-500"></div>
              
              <button 
                onClick={actions.cancelChanges}
                className="flex items-center space-x-1 px-3 py-1 bg-slate-400 border border-slate-500 rounded-sm hover:bg-slate-500 text-slate-800"
                title="Cancel"
              >
                <X className="w-4 h-4" />
                <span className="text-sm">Cancel</span>
              </button>
              
              <div className="w-px h-6 bg-slate-500"></div>
              
              <button 
                className="flex items-center space-x-1 px-3 py-1 bg-slate-400 border border-slate-500 rounded-sm hover:bg-slate-500 text-slate-800"
                title="Edit"
              >
                <Edit className="w-4 h-4" />
                <span className="text-sm">A</span>
              </button>
              
              <button 
                className="flex items-center space-x-1 px-3 py-1 bg-slate-400 border border-slate-500 rounded-sm hover:bg-slate-500 text-slate-800"
                title="Delete"
              >
                <Trash2 className="w-4 h-4" />
              </button>
              
              <div className="w-px h-6 bg-slate-500"></div>
              
              <button 
                className="flex items-center space-x-1 px-3 py-1 bg-slate-400 border border-slate-500 rounded-sm hover:bg-slate-500 text-slate-800"
                title="Print"
              >
                <Printer className="w-4 h-4" />
              </button>
              
              <button 
                className="flex items-center space-x-1 px-3 py-1 bg-slate-400 border border-slate-500 rounded-sm hover:bg-slate-500 text-slate-800"
                title="Export"
              >
                <FileText className="w-4 h-4" />
              </button>
              
              <div className="flex-1"></div>
              
              {/* Search Box */}
              <div className="flex items-center space-x-2">
                <Search className="w-4 h-4 text-slate-600" />
                <input
                  type="text"
                  placeholder="Search..."
                  value={state.searchTerm}
                  onChange={(e) => actions.setSearchTerm(e.target.value)}
                  className="px-2 py-1 text-sm bg-white border border-slate-400 rounded-sm focus:outline-none focus:border-blue-500 w-32"
                />
              </div>
            </div>
          </div>

          {/* Table Container */}
          <div className="overflow-auto max-h-96">
            <table className="w-full border-collapse">
              {/* Table Header */}
              <thead>
                <tr className="bg-gradient-to-b from-slate-300 to-slate-400 border-b border-slate-500">
                  <th 
                    className="px-2 py-2 text-left border-r border-slate-500 text-slate-800 font-semibold text-sm cursor-pointer hover:bg-slate-200 min-w-12"
                    onClick={() => handleHeaderClick('trNo')}
                  >
                    Tr. No. {getSortIcon('trNo')}
                  </th>
                  <th 
                    className="px-2 py-2 text-left border-r border-slate-500 text-slate-800 font-semibold text-sm cursor-pointer hover:bg-slate-200 min-w-20"
                    onClick={() => handleHeaderClick('vchrNo')}
                  >
                    Vchr No. {getSortIcon('vchrNo')}
                  </th>
                  <th 
                    className="px-2 py-2 text-left border-r border-slate-500 text-slate-800 font-semibold text-sm cursor-pointer hover:bg-slate-200 min-w-20"
                    onClick={() => handleHeaderClick('mbNo')}
                  >
                    MB No. {getSortIcon('mbNo')}
                  </th>
                  <th 
                    className="px-2 py-2 text-left border-r border-slate-500 text-slate-800 font-semibold text-sm cursor-pointer hover:bg-slate-200 min-w-32"
                    onClick={() => handleHeaderClick('name')}
                  >
                    Name {getSortIcon('name')}
                  </th>
                  <th 
                    className="px-2 py-2 text-left border-r border-slate-500 text-slate-800 font-semibold text-sm cursor-pointer hover:bg-slate-200 min-w-16"
                    onClick={() => handleHeaderClick('noOfAcc')}
                  >
                    No.Of Acc {getSortIcon('noOfAcc')}
                  </th>
                  <th 
                    className="px-2 py-2 text-left border-r border-slate-500 text-slate-800 font-semibold text-sm cursor-pointer hover:bg-slate-200 min-w-20"
                    onClick={() => handleHeaderClick('head')}
                  >
                    Head {getSortIcon('head')}
                  </th>
                  <th 
                    className="px-2 py-2 text-left border-r border-slate-500 text-slate-800 font-semibold text-sm cursor-pointer hover:bg-slate-200 min-w-16"
                    onClick={() => handleHeaderClick('transType')}
                  >
                    Trans Type {getSortIcon('transType')}
                  </th>
                  <th 
                    className="px-2 py-2 text-left border-r border-slate-500 text-slate-800 font-semibold text-sm cursor-pointer hover:bg-slate-200 min-w-24"
                    onClick={() => handleHeaderClick('transAmount')}
                  >
                    Trans Amount {getSortIcon('transAmount')}
                  </th>
                  <th 
                    className="px-2 py-2 text-left border-r border-slate-500 text-slate-800 font-semibold text-sm cursor-pointer hover:bg-slate-200 min-w-16"
                    onClick={() => handleHeaderClick('vchrTyp')}
                  >
                    Vchr Typ {getSortIcon('vchrTyp')}
                  </th>
                  <th 
                    className="px-2 py-2 text-left border-r border-slate-500 text-slate-800 font-semibold text-sm cursor-pointer hover:bg-slate-200 min-w-20"
                    onClick={() => handleHeaderClick('chequeNo')}
                  >
                    Cheque No. {getSortIcon('chequeNo')}
                  </th>
                  <th 
                    className="px-2 py-2 text-left text-slate-800 font-semibold text-sm cursor-pointer hover:bg-slate-200 min-w-24"
                    onClick={() => handleHeaderClick('chequeDate')}
                  >
                    Cheque Date {getSortIcon('chequeDate')}
                  </th>
                </tr>
              </thead>

              {/* Table Body */}
              <tbody>
                {filteredRecords.map((record, index) => (
                  <tr 
                    key={record.id}
                    className={`border-b border-slate-400 hover:bg-slate-100 ${
                      state.selectedRecords.has(record.id) ? 'bg-blue-100' : 
                      index % 2 === 0 ? 'bg-slate-50' : 'bg-white'
                    }`}
                    onClick={() => actions.selectRecord(record.id)}
                  >
                    <td className="px-2 py-2 border-r border-slate-400 text-sm text-slate-700">
                      {record.trNo}
                    </td>
                    <td className="px-2 py-2 border-r border-slate-400 text-sm text-slate-700">
                      {record.vchrNo}
                    </td>
                    <td className="px-2 py-2 border-r border-slate-400 text-sm text-slate-700">
                      {record.mbNo}
                    </td>
                    <td className="px-2 py-2 border-r border-slate-400 text-sm text-slate-700">
                      {record.name}
                    </td>
                    <td className="px-2 py-2 border-r border-slate-400 text-sm text-slate-700 text-center">
                      {record.noOfAcc}
                    </td>
                    <td className="px-2 py-2 border-r border-slate-400 text-sm text-slate-700">
                      {record.head}
                    </td>
                    <td className="px-2 py-2 border-r border-slate-400 text-sm text-slate-700">
                      {record.transType}
                    </td>
                    <td className="px-2 py-2 border-r border-slate-400 text-sm text-slate-700 text-right">
                      {record.transAmount}
                    </td>
                    <td className="px-2 py-2 border-r border-slate-400 text-sm text-slate-700">
                      {record.vchrTyp}
                    </td>
                    <td className="px-2 py-2 border-r border-slate-400 text-sm text-slate-700">
                      {record.chequeNo}
                    </td>
                    <td className="px-2 py-2 text-sm text-slate-700">
                      {record.chequeDate}
                    </td>
                  </tr>
                ))}
                
                {/* Empty rows for visual consistency */}
                {Array.from({ length: Math.max(0, 10 - filteredRecords.length) }).map((_, index) => (
                  <tr key={`empty-${index}`} className={`border-b border-slate-400 ${
                    index % 2 === filteredRecords.length % 2 ? 'bg-slate-50' : 'bg-white'
                  }`}>
                    <td className="px-2 py-2 border-r border-slate-400 text-sm">&nbsp;</td>
                    <td className="px-2 py-2 border-r border-slate-400 text-sm">&nbsp;</td>
                    <td className="px-2 py-2 border-r border-slate-400 text-sm">&nbsp;</td>
                    <td className="px-2 py-2 border-r border-slate-400 text-sm">&nbsp;</td>
                    <td className="px-2 py-2 border-r border-slate-400 text-sm">&nbsp;</td>
                    <td className="px-2 py-2 border-r border-slate-400 text-sm">&nbsp;</td>
                    <td className="px-2 py-2 border-r border-slate-400 text-sm">&nbsp;</td>
                    <td className="px-2 py-2 border-r border-slate-400 text-sm">&nbsp;</td>
                    <td className="px-2 py-2 border-r border-slate-400 text-sm">&nbsp;</td>
                    <td className="px-2 py-2 border-r border-slate-400 text-sm">&nbsp;</td>
                    <td className="px-2 py-2 text-sm">&nbsp;</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Status Bar */}
          <div className="bg-gradient-to-b from-slate-300 to-slate-400 px-4 py-2 border-t border-slate-500 rounded-b-lg">
            <div className="flex justify-between items-center text-sm text-slate-700">
              <div className="flex space-x-4">
                <span>Records: {filteredRecords.length}</span>
                <span>Selected: {state.selectedRecords.size}</span>
              </div>
              <div className="flex items-center space-x-2">
                <button 
                  onClick={actions.selectAllRecords}
                  className="px-2 py-1 bg-slate-400 border border-slate-500 rounded-sm hover:bg-slate-500 text-xs"
                >
                  Select All
                </button>
                <button 
                  onClick={actions.clearSelection}
                  className="px-2 py-1 bg-slate-400 border border-slate-500 rounded-sm hover:bg-slate-500 text-xs"
                >
                  Clear
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PassTransactions;