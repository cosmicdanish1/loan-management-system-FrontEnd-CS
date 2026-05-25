import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { DatePicker, Button, ConfigProvider, Checkbox, Input, Tabs } from 'antd';
import {
  Printer,
  FileDown,
  Scale,
  Calendar,
  FileCheck,
  Activity,
  Search,
  Building2,
  Settings
} from 'lucide-react';
import dayjs, { Dayjs } from 'dayjs';
import { apiService } from '../../../../../services/api';

const showDialog = async (type: 'info' | 'warning' | 'error', title: string, detail: string): Promise<void> => {
  if ((window as any).electronAPI?.showMessageBox) {
    await (window as any).electronAPI.showMessageBox({ type, title: 'electron-react-ts', message: title, detail, buttons: ['OK'], defaultId: 0 });
  }
};

const { TabPane } = Tabs;

interface BalanceSheetItem {
  headCode: string;
  headName: string;
  openingBalance: number;
  debit: number;
  credit: number;
  closingBalance: number;
}

interface BalanceSheetData {
  liabilities: BalanceSheetItem[];
  assets: BalanceSheetItem[];
  totals: {
    totalLiabilities: number;
    totalAssets: number;
    difference: number;
  };
}

interface FinancialOptions {
  includeFinancialYrOpBal: boolean;
  zeroClosingBalance: boolean;
  zeroTransactionAc: boolean;
  profitLossTransferAccount: string;
}

const PLBalanceSheet: React.FC = () => {
  const [activeTab, setActiveTab] = useState<string>('1');
  const [data, setData] = useState<BalanceSheetData | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [fromDate, setFromDate] = useState<Dayjs | null>(dayjs('2019-11-01'));
  const [toDate, setToDate] = useState<Dayjs | null>(dayjs('2020-03-31'));
  const [options, setOptions] = useState<FinancialOptions>({
    includeFinancialYrOpBal: true,
    zeroClosingBalance: false,
    zeroTransactionAc: true,
    profitLossTransferAccount: ''
  });

  const fetchBalanceSheet = async () => {
    setLoading(true);
    try {
      const response = await apiService.getBalanceSheet(
        fromDate?.format('YYYY-MM-DD'),
        toDate?.format('YYYY-MM-DD')
      );

      if (response.success && response.data) {
        setData(response.data);
      } else {
        setData(null);
        await showDialog('warning', 'No Data', 'No balance sheet data found');
      }
    } catch (error) {
      console.error('Error fetching balance sheet data:', error);
      await showDialog('error', 'Fetch Error', 'Failed to load balance sheet data');
      setData(null);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = useCallback((amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(Math.abs(amount));
  }, []);

  const handleShow = () => {
    fetchBalanceSheet();
    setActiveTab('4'); // Switch to Balance Sheet tab
  };

  const handlePrint = async () => {
    if (!data) {
      await showDialog('warning', 'No Data', 'No data available for printing');
      return;
    }
    window.print();
  };

  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: '#7c3aed',
          borderRadius: 8,
        },
      }}
    >
      <div className="h-screen flex bg-slate-50 font-sans overflow-hidden">
        
        {/* Main Content - Full Width Legacy Style */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Header */}
          <div className="bg-white border-b border-slate-200 px-4 py-2 shrink-0">
            <div className="flex items-center gap-3">
              <div className="bg-purple-600 p-2 rounded-lg text-white shadow-lg">
                <Scale size={18} />
              </div>
              <div>
                <h1 className="text-lg font-black text-slate-800 tracking-tight">Espat Karmchan Co-Operative Credit Society Limited.</h1>
                <div className="flex items-center gap-2 mt-0.5 text-xs font-bold text-slate-400 uppercase tracking-wider">
                  <FileCheck size={10} className="text-purple-500" />
                  Financial Statements
                </div>
              </div>
            </div>
          </div>

          {/* Legacy Tab Interface */}
          <div className="flex-1 p-2 overflow-auto">
            <div className="bg-white rounded-lg shadow-sm border border-slate-200 overflow-hidden">
              
              {/* Custom Tab Headers - Legacy Style */}
              <div className="border-b border-slate-200 bg-slate-50">
                <div className="flex">
                  {[
                    { key: '1', label: 'Step 1.' },
                    { key: '2', label: '2. Trial Balance' },
                    { key: '3', label: '3. Profit and Loss' },
                    { key: '4', label: '4. Balance Sheet' }
                  ].map((tab) => (
                    <button
                      key={tab.key}
                      onClick={() => setActiveTab(tab.key)}
                      className={`px-3 py-1.5 text-xs font-bold border-r border-slate-200 transition-colors ${
                        activeTab === tab.key
                          ? 'bg-white text-purple-700 border-b-2 border-purple-600'
                          : 'text-slate-600 hover:text-slate-800 hover:bg-slate-100'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Tab Content */}
              <div className="p-3">
                
                {/* Step 1 - Date Selection */}
                {activeTab === '1' && (
                  <div className="space-y-3">
                    
                    {/* Section 1 - DATE */}
                    <div className="border-2 border-blue-300 rounded-lg p-3 bg-blue-50/30">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="bg-blue-600 text-white w-4 h-4 rounded-full flex items-center justify-center text-xs font-bold">1</span>
                        <h3 className="text-xs font-black text-slate-800 uppercase">DATE</h3>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-bold text-slate-700 mb-1">From</label>
                          <DatePicker
                            value={fromDate}
                            onChange={setFromDate}
                            className="w-full h-8"
                            format="DD-MMM-YYYY"
                            placeholder="01-Nov-2019"
                          />
                        </div>
                        
                        <div>
                          <label className="block text-xs font-bold text-slate-700 mb-1">To</label>
                          <DatePicker
                            value={toDate}
                            onChange={setToDate}
                            className="w-full h-8"
                            format="DD-MMM-YYYY"
                            placeholder="31-Mar-2020"
                          />
                          <p className="text-xs text-slate-500 mt-0.5 italic">(Date depends on Fin'Yr)</p>
                        </div>
                      </div>
                    </div>

                    {/* Section 2 - Include Financial Yr OpBal */}
                    <div className="border-2 border-blue-300 rounded-lg p-3 bg-blue-50/30">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="bg-blue-600 text-white w-4 h-4 rounded-full flex items-center justify-center text-xs font-bold">2</span>
                      </div>
                      
                      <Checkbox
                        checked={options.includeFinancialYrOpBal}
                        onChange={(e) => setOptions(prev => ({ ...prev, includeFinancialYrOpBal: e.target.checked }))}
                        className="text-xs font-bold"
                      >
                        Include Financial Yr OpBal
                      </Checkbox>
                    </div>

                    {/* Section 3 - Suppress A/c with */}
                    <div className="border-2 border-blue-300 rounded-lg p-3 bg-blue-50/30">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="bg-blue-600 text-white w-4 h-4 rounded-full flex items-center justify-center text-xs font-bold">3</span>
                        <h3 className="text-xs font-black text-slate-800 uppercase">Suppress A/c with</h3>
                      </div>
                      
                      <div className="space-y-1">
                        <Checkbox
                          checked={options.zeroClosingBalance}
                          onChange={(e) => setOptions(prev => ({ ...prev, zeroClosingBalance: e.target.checked }))}
                          className="text-xs font-bold"
                        >
                          Zero Closing Balance
                        </Checkbox>
                        
                        <Checkbox
                          checked={options.zeroTransactionAc}
                          onChange={(e) => setOptions(prev => ({ ...prev, zeroTransactionAc: e.target.checked }))}
                          className="text-xs font-bold"
                        >
                          Zero Transaction A/c
                        </Checkbox>
                      </div>
                    </div>

                    {/* Section 4 - Profit/Loss Transfer */}
                    <div className="border-2 border-blue-300 rounded-lg p-3 bg-blue-50/30">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="bg-blue-600 text-white w-4 h-4 rounded-full flex items-center justify-center text-xs font-bold">4</span>
                      </div>
                      
                      <div className="space-y-1">
                        <p className="text-xs font-bold text-slate-700">
                          Profit/Loss will be transferred to<br />
                          Balance Sheet in Ledger Account
                        </p>
                        
                        <div className="border-b border-slate-300 pb-1">
                          <Input
                            value={options.profitLossTransferAccount}
                            onChange={(e) => setOptions(prev => ({ ...prev, profitLossTransferAccount: e.target.value }))}
                            className="border-none shadow-none p-0 text-xs"
                            placeholder="Enter account name..."
                          />
                        </div>
                      </div>
                    </div>

                    {/* Show Button */}
                    <div className="flex justify-end pt-2">
                      <Button
                        type="primary"
                        className="bg-purple-600 hover:bg-purple-700 px-6 h-8 text-xs font-bold uppercase tracking-wider"
                        onClick={handleShow}
                        loading={loading}
                      >
                        Show
                      </Button>
                    </div>
                  </div>
                )}

                {/* Trial Balance Tab */}
                {activeTab === '2' && (
                  <div className="text-center py-12">
                    <Settings size={48} className="text-slate-300 mx-auto mb-3" />
                    <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wide">Trial Balance</h3>
                    <p className="text-xs text-slate-400 mt-1">Configure settings in Step 1 and click Show</p>
                  </div>
                )}

                {/* Profit and Loss Tab */}
                {activeTab === '3' && (
                  <div className="text-center py-12">
                    <Settings size={48} className="text-slate-300 mx-auto mb-3" />
                    <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wide">Profit and Loss</h3>
                    <p className="text-xs text-slate-400 mt-1">Configure settings in Step 1 and click Show</p>
                  </div>
                )}

                {/* Balance Sheet Tab */}
                {activeTab === '4' && (
                  <div>
                    {loading ? (
                      <div className="text-center py-12">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600 mx-auto mb-3"></div>
                        <span className="text-slate-500 font-bold text-sm">Loading balance sheet...</span>
                      </div>
                    ) : data ? (
                      <div className="legacy-report-compact font-mono text-xs">
                        {/* Company Header */}
                        <div className="text-center mb-3 border-b border-dashed border-slate-300 pb-2">
                          <div className="text-sm font-bold text-slate-800">Espat Karmchan Co-Operative Credit Society Limited.</div>
                          <div className="text-xs text-slate-600 mt-0.5">Sector 27A, Nigdi, Pradhikaran, Pune - 411044</div>
                          <div className="text-sm font-bold text-slate-700 mt-1">BALANCE SHEET</div>
                          <div className="text-xs text-slate-600">As on {toDate?.format('DD MMMM YYYY')}</div>
                        </div>

                        {/* Balance Sheet Layout - Two Columns */}
                        <div className="grid grid-cols-2 gap-3">
                          
                          {/* Liabilities Column */}
                          <div>
                            <div className="border border-slate-400">
                              <div className="bg-slate-100 border-b border-slate-400 py-1 px-2">
                                <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">LIABILITIES</h4>
                              </div>
                              
                              <table className="w-full text-xs">
                                <tbody>
                                  {data.liabilities && Array.isArray(data.liabilities) && data.liabilities.length > 0 ? data.liabilities.map((item, index) => (
                                    <tr key={item.headCode} className="border-b border-slate-200">
                                      <td className="py-1 px-2 text-slate-700 font-medium">
                                        <div className="flex flex-col">
                                          <span className="font-bold text-xs">{item.headName}</span>
                                          <span className="text-xs text-slate-500">{item.headCode}</span>
                                        </div>
                                      </td>
                                      <td className="py-1 px-2 text-right text-slate-800 font-bold text-xs">
                                        {formatCurrency(item.closingBalance)}
                                      </td>
                                    </tr>
                                  )) : (
                                    <tr>
                                      <td colSpan={2} className="py-4 px-3 text-center text-slate-400 text-xs">
                                        No liability data available
                                      </td>
                                    </tr>
                                  )}
                                  
                                  {/* Total Liabilities */}
                                  <tr className="border-t-2 border-slate-400 bg-slate-50 font-bold">
                                    <td className="py-1 px-2 text-slate-800 uppercase tracking-wider font-black text-xs">
                                      TOTAL
                                    </td>
                                    <td className="py-1 px-2 text-right text-slate-800 font-black text-xs">
                                      {data.totals && formatCurrency(data.totals.totalLiabilities || 0)}
                                    </td>
                                  </tr>
                                </tbody>
                              </table>
                            </div>
                          </div>

                          {/* Assets Column */}
                          <div>
                            <div className="border border-slate-400">
                              <div className="bg-slate-100 border-b border-slate-400 py-1 px-2">
                                <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">ASSETS</h4>
                              </div>
                              
                              <table className="w-full text-xs">
                                <tbody>
                                  {data.assets && Array.isArray(data.assets) && data.assets.length > 0 ? data.assets.map((item, index) => (
                                    <tr key={item.headCode} className="border-b border-slate-200">
                                      <td className="py-1 px-2 text-slate-700 font-medium">
                                        <div className="flex flex-col">
                                          <span className="font-bold text-xs">{item.headName}</span>
                                          <span className="text-xs text-slate-500">{item.headCode}</span>
                                        </div>
                                      </td>
                                      <td className="py-1 px-2 text-right text-slate-800 font-bold text-xs">
                                        {formatCurrency(item.closingBalance)}
                                      </td>
                                    </tr>
                                  )) : (
                                    <tr>
                                      <td colSpan={2} className="py-4 px-3 text-center text-slate-400 text-xs">
                                        No asset data available
                                      </td>
                                    </tr>
                                  )}
                                  
                                  {/* Total Assets */}
                                  <tr className="border-t-2 border-slate-400 bg-slate-50 font-bold">
                                    <td className="py-1 px-2 text-slate-800 uppercase tracking-wider font-black text-xs">
                                      TOTAL
                                    </td>
                                    <td className="py-1 px-2 text-right text-slate-800 font-black text-xs">
                                      {data.totals && formatCurrency(data.totals.totalAssets || 0)}
                                    </td>
                                  </tr>
                                </tbody>
                              </table>
                            </div>
                          </div>
                        </div>

                        {/* Print Button */}
                        <div className="flex justify-end mt-3 pt-2 border-t border-slate-200">
                          <Button
                            icon={<Printer size={14} />}
                            className="h-7 px-3 text-xs font-bold"
                            onClick={handlePrint}
                          >
                            Print
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <div className="text-center py-12">
                        <Search size={48} className="text-slate-300 mx-auto mb-3" />
                        <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wide">No Balance Sheet Data</h3>
                        <p className="text-xs text-slate-400 mt-1">Configure settings in Step 1 and click Show</p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Print Styles */}
      <style>{`
        @media print {
          .ant-btn, .ant-picker, .ant-checkbox, .ant-input { display: none !important; }
          body { margin: 0; padding: 20px; }
          table { page-break-inside: auto; }
          tr { page-break-inside: avoid; page-break-after: auto; }
          thead { display: table-header-group; }
          tfoot { display: table-footer-group; }
        }
        
        .legacy-report-compact table {
          border-collapse: collapse;
        }
        
        .grid-cols-2 {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }
      `}</style>
    </ConfigProvider>
  );
};

export default PLBalanceSheet;