import React, { useState, useEffect } from 'react';
import { 
  BookOpen, 
  Calendar, 
  DollarSign, 
  TrendingUp, 
  TrendingDown, 
  RefreshCw, 
  AlertCircle, 
  Printer,
  Monitor,
  Eye,
  FileText,
  Calculator,
  Users,
  Banknote
} from 'lucide-react';
import { apiService } from '../../../../../services/api';

interface DayBookSBEntry {
  mbNo: string;
  memberName: string;
  voucherNo: string;
  transactionType: 'CR' | 'DR';
  amount: number;
  headCode: string;
  headName: string;
  narration: string;
  username: string;
  transactionTime: Date;
}

interface DayBookSBSummary {
  date: string;
  totalReceipts: number;
  totalPayments: number;
  netBalance: number;
  openingBalance: number;
  closingBalance: number;
  entries: DayBookSBEntry[];
  totalTransactions: number;
}

const DayBookSB: React.FC = () => {
  const [selectedDate, setSelectedDate] = useState<string>(
    new Date().toISOString().split('T')[0] || ''
  );
  const [outputType, setOutputType] = useState<'screen' | 'printer'>('screen');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dayBookSBData, setDayBookSBData] = useState<DayBookSBSummary | null>(null);

  useEffect(() => {
    loadDayBookSBData();
  }, [selectedDate]);

  const loadDayBookSBData = async () => {
    if (!selectedDate) return;

    setIsLoading(true);
    setError(null);

    try {
      console.log('🔍 Making API call with date:', selectedDate, 'outputType:', outputType);
      const response = await apiService.getDayBookSBReport(selectedDate, outputType);
      console.log('📡 Day Book SB API Response:', response);
      console.log('📊 Response structure check:', {
        success: response.success,
        hasData: !!response.data,
        dataKeys: response.data ? Object.keys(response.data) : [],
        nestedData: response.data?.data,
        nestedDataKeys: response.data?.data ? Object.keys(response.data.data) : []
      });
      
      if (response.success && response.data) {
        // Handle nested response structure: response.data.data.data
        const backendResponse = response.data;
        console.log('🔧 Backend response:', backendResponse);
        
        // Extract data from nested structure: response.data.data.data
        let actualData;
        if (backendResponse.data && backendResponse.data.data) {
          actualData = backendResponse.data.data; // This is the actual transaction data
        } else if (backendResponse.data) {
          actualData = backendResponse.data;
        } else {
          actualData = backendResponse;
        }
        console.log('✅ Processed SB data:', actualData);
        console.log('📈 Entries found:', actualData.entries?.length || 0);
        
        if (actualData.entries && actualData.entries.length > 0) {
          console.log('📄 Sample entry:', actualData.entries[0]);
        }
        
        setDayBookSBData({
          ...actualData,
          entries: actualData.entries || []
        });
      } else {
        console.error('❌ API call failed:', response);
        setError(response.error || 'Failed to load day book SB data');
      }
    } catch (error) {
      setError('Failed to load day book SB data');
      console.error('Day book SB loading error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  };

  const formatDate = (dateString: string): string => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  };

  const formatTime = (timeString: string): string => {
    return new Date(timeString).toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  };

  const handlePrint = () => {
    try {
      const printContainer = document.createElement('div');
      printContainer.innerHTML = generatePrintHTML();
      printContainer.style.display = 'none';
      document.body.appendChild(printContainer);

      const printStyles = document.createElement('style');
      printStyles.innerHTML = `
        @media print {
          body * { visibility: hidden; }
          .print-content, .print-content * { visibility: visible; }
          .print-content { 
            position: absolute; 
            left: 0; 
            top: 0; 
            width: 100%; 
            background: white;
            padding: 0;
            margin: 0;
          }
          .no-print { display: none !important; }
          
          .print-header {
            text-align: center;
            margin-bottom: 20px;
            border-bottom: 2px solid #000;
            padding-bottom: 15px;
          }
          .print-header h1 {
            margin: 0;
            font-size: 24px;
            font-weight: bold;
          }
          .print-header h2 {
            margin: 5px 0;
            font-size: 18px;
            font-weight: normal;
          }
          .print-summary {
            display: flex;
            justify-content: space-between;
            margin: 20px 0;
            padding: 15px;
            border: 1px solid #000;
            background-color: #f9f9f9;
          }
          .print-table {
            width: 100%;
            border-collapse: collapse;
            margin: 20px 0;
          }
          .print-table th, .print-table td {
            border: 1px solid #000;
            padding: 8px;
            text-align: left;
          }
          .print-table th {
            background-color: #f0f0f0;
            font-weight: bold;
            text-align: center;
          }
          .print-table tfoot td {
            font-weight: bold;
            background-color: #f9f9f9;
          }
          .print-footer {
            margin-top: 40px;
            text-align: center;
            font-size: 12px;
            border-top: 1px solid #ccc;
            padding-top: 15px;
          }
        }
      `;
      document.head.appendChild(printStyles);

      printContainer.className = 'print-content';
      window.print();

      setTimeout(() => {
        document.body.removeChild(printContainer);
        document.head.removeChild(printStyles);
      }, 1000);

    } catch (error) {
      console.error('Print error:', error);
      setError('Failed to print report. Please try again.');
    }
  };

  const generatePrintHTML = (): string => {
    const currentDate = new Date().toLocaleString();
    const reportDate = selectedDate ? formatDate(selectedDate) : 'N/A';
    
    let tableRows = '';
    if (dayBookSBData?.entries) {
      tableRows = dayBookSBData.entries.map(entry => `
        <tr>
          <td>${entry.mbNo || '-'}</td>
          <td>${entry.memberName || '-'}</td>
          <td>${entry.voucherNo || '-'}</td>
          <td style="text-align: center;">${entry.transactionType || '-'}</td>
          <td style="text-align: right;">${(entry.amount || 0) > 0 ? '₹' + formatCurrency(entry.amount || 0) : '-'}</td>
          <td>${entry.headCode || '-'}</td>
          <td>${entry.headName || '-'}</td>
          <td>${entry.narration || '-'}</td>
          <td>${entry.username || '-'}</td>
          <td>${entry.transactionTime ? formatTime(entry.transactionTime.toString()) : '-'}</td>
        </tr>
      `).join('');
    }

    return `
      <div class="print-header">
        <h1>Trust Nagpur</h1>
        <h2>Day Book [SB] - Savings Bank Transactions</h2>
        <p>Date: ${reportDate}</p>
      </div>

      ${dayBookSBData ? `
        <div class="print-summary">
          <div>
            <strong>Opening Balance</strong><br>
            ₹${formatCurrency(dayBookSBData.openingBalance || 0)}
          </div>
          <div>
            <strong>Total Receipts</strong><br>
            ₹${formatCurrency(dayBookSBData.totalReceipts || 0)}
          </div>
          <div>
            <strong>Total Payments</strong><br>
            ₹${formatCurrency(dayBookSBData.totalPayments || 0)}
          </div>
          <div>
            <strong>Closing Balance</strong><br>
            ₹${formatCurrency(dayBookSBData.closingBalance || 0)}
          </div>
        </div>

        ${dayBookSBData.entries && dayBookSBData.entries.length > 0 ? `
          <table class="print-table">
            <thead>
              <tr>
                <th>MB No</th>
                <th>Member Name</th>
                <th>Voucher No</th>
                <th>Type</th>
                <th>Amount</th>
                <th>Head Code</th>
                <th>Head Name</th>
                <th>Narration</th>
                <th>User</th>
                <th>Time</th>
              </tr>
            </thead>
            <tbody>
              ${tableRows}
            </tbody>
            <tfoot>
              <tr>
                <td colspan="4">TOTAL</td>
                <td style="text-align: right;">₹${formatCurrency((dayBookSBData.totalReceipts || 0) + (dayBookSBData.totalPayments || 0))}</td>
                <td colspan="5">Transactions: ${dayBookSBData.totalTransactions || 0}</td>
              </tr>
            </tfoot>
          </table>
        ` : `
          <div style="text-align: center; padding: 40px; font-style: italic;">
            No SB transactions found for ${reportDate}
          </div>
        `}
      ` : `
        <div style="text-align: center; padding: 40px; font-style: italic;">
          No data available. Please load the report first.
        </div>
      `}

      <div class="print-footer">
        <p>Generated on: ${currentDate}</p>
        <p>Trust Nagpur - Day Book [SB] Report</p>
      </div>
    `;
  };

  return (
    <div className="h-screen bg-gray-50 p-2 overflow-auto">
      <div className="max-w-full mx-auto">
        {/* Header */}
        <div className="bg-white rounded shadow-sm border border-gray-200 p-3 mb-3 no-print">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-2">
              <div className="p-1 bg-green-100 rounded">
                <Banknote className="w-4 h-4 text-green-600" />
              </div>
              <div>
                <h1 className="text-lg font-semibold text-gray-900">Day Book [SB] - Savings Bank</h1>
                <p className="text-xs text-gray-600">Savings Bank transactions and balances</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={handlePrint}
                className="flex items-center gap-1 px-3 py-1.5 text-sm bg-purple-600 text-white rounded hover:bg-purple-700"
              >
                <Printer className="w-3 h-3" />
                Print
              </button>
            </div>
          </div>
        </div>

        {/* Controls */}
        <div className="bg-white rounded shadow-sm border border-gray-200 p-3 mb-3 no-print">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                <Calendar className="w-3 h-3 inline mr-1" />
                Date
              </label>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="w-full px-2 py-1.5 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Output Type
              </label>
              <div className="flex gap-3">
                <label className="flex items-center text-sm">
                  <input
                    type="radio"
                    value="screen"
                    checked={outputType === 'screen'}
                    onChange={(e) => setOutputType(e.target.value as 'screen' | 'printer')}
                    className="mr-1"
                  />
                  <Monitor className="w-3 h-3 mr-1" />
                  Screen
                </label>
                <label className="flex items-center text-sm">
                  <input
                    type="radio"
                    value="printer"
                    checked={outputType === 'printer'}
                    onChange={(e) => setOutputType(e.target.value as 'screen' | 'printer')}
                    className="mr-1"
                  />
                  <Printer className="w-3 h-3 mr-1" />
                  Printer
                </label>
              </div>
            </div>

            <div className="sm:col-span-2 lg:col-span-1 flex items-end">
              <button
                onClick={loadDayBookSBData}
                disabled={isLoading}
                className="flex items-center gap-1 px-3 py-1.5 text-sm bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50 w-full justify-center"
              >
                {isLoading ? (
                  <RefreshCw className="w-3 h-3 animate-spin" />
                ) : (
                  <Eye className="w-3 h-3" />
                )}
                Load SB Report
              </button>
            </div>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded p-2 mb-2 no-print">
            <div className="flex items-center gap-1">
              <AlertCircle className="w-4 h-4 text-red-600" />
              <span className="text-sm text-red-800">{error}</span>
            </div>
          </div>
        )}

        {/* Summary Cards */}
        {dayBookSBData && (
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-2 mb-3 no-print">
            <div className="bg-white rounded shadow-sm border border-gray-200 p-2">
              <div className="flex items-center gap-2">
                <div className="p-1 bg-blue-100 rounded">
                  <Calculator className="w-3 h-3 text-blue-600" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-medium text-gray-600 truncate">Opening Balance</p>
                  <p className="text-sm font-bold text-gray-900 truncate">₹{formatCurrency(dayBookSBData?.openingBalance || 0)}</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded shadow-sm border border-gray-200 p-2">
              <div className="flex items-center gap-2">
                <div className="p-1 bg-green-100 rounded">
                  <TrendingUp className="w-3 h-3 text-green-600" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-medium text-gray-600 truncate">Total Receipts</p>
                  <p className="text-sm font-bold text-green-600 truncate">₹{formatCurrency(dayBookSBData?.totalReceipts || 0)}</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded shadow-sm border border-gray-200 p-2">
              <div className="flex items-center gap-2">
                <div className="p-1 bg-red-100 rounded">
                  <TrendingDown className="w-3 h-3 text-red-600" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-medium text-gray-600 truncate">Total Payments</p>
                  <p className="text-sm font-bold text-red-600 truncate">₹{formatCurrency(dayBookSBData?.totalPayments || 0)}</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded shadow-sm border border-gray-200 p-2">
              <div className="flex items-center gap-2">
                <div className="p-1 bg-purple-100 rounded">
                  <DollarSign className="w-3 h-3 text-purple-600" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-medium text-gray-600 truncate">Closing Balance</p>
                  <p className="text-sm font-bold text-purple-600 truncate">₹{formatCurrency(dayBookSBData?.closingBalance || 0)}</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded shadow-sm border border-gray-200 p-2">
              <div className="flex items-center gap-2">
                <div className="p-1 bg-orange-100 rounded">
                  <Users className="w-3 h-3 text-orange-600" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-medium text-gray-600 truncate">Transactions</p>
                  <p className="text-sm font-bold text-orange-600 truncate">{dayBookSBData?.totalTransactions || 0}</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* SB Transactions Table */}
        <div className="bg-white rounded shadow-sm border border-gray-200 overflow-hidden">
          <div className="p-3">
            <h3 className="text-sm font-semibold text-gray-900 mb-2">Savings Bank Transaction Details</h3>
            
            {isLoading ? (
              <div className="flex items-center justify-center py-8">
                <RefreshCw className="w-5 h-5 animate-spin text-blue-600" />
                <span className="ml-2 text-sm text-gray-600">Loading SB day book data...</span>
              </div>
            ) : dayBookSBData && dayBookSBData.entries && dayBookSBData.entries.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                        MB No
                      </th>
                      <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                        Member Name
                      </th>
                      <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                        Voucher No
                      </th>
                      <th className="px-3 py-2 text-center text-xs font-medium text-gray-500 uppercase">
                        Type
                      </th>
                      <th className="px-3 py-2 text-right text-xs font-medium text-gray-500 uppercase">
                        Amount
                      </th>
                      <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                        Head
                      </th>
                      <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                        Narration
                      </th>
                      <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                        User
                      </th>
                      <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                        Time
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {(dayBookSBData.entries || []).map((entry, index) => (
                      <tr key={index} className="hover:bg-gray-50">
                        <td className="px-3 py-2 whitespace-nowrap text-xs font-medium text-gray-900">
                          {entry.mbNo || '-'}
                        </td>
                        <td className="px-3 py-2 text-xs text-gray-900 max-w-0">
                          <div className="truncate" title={entry.memberName || ''}>
                            {entry.memberName || '-'}
                          </div>
                        </td>
                        <td className="px-3 py-2 whitespace-nowrap text-xs text-blue-600 font-medium">
                          {entry.voucherNo || '-'}
                        </td>
                        <td className="px-3 py-2 whitespace-nowrap text-xs text-center">
                          <span className={`px-2 py-1 rounded text-xs font-medium ${
                            entry.transactionType === 'CR' 
                              ? 'bg-green-100 text-green-800' 
                              : 'bg-red-100 text-red-800'
                          }`}>
                            {entry.transactionType}
                          </span>
                        </td>
                        <td className="px-3 py-2 whitespace-nowrap text-xs text-right">
                          <span className={`font-semibold ${
                            entry.transactionType === 'CR' ? 'text-green-600' : 'text-red-600'
                          }`}>
                            ₹{formatCurrency(entry.amount || 0)}
                          </span>
                        </td>
                        <td className="px-3 py-2 text-xs text-gray-900">
                          <div className="truncate" title={entry.headName || ''}>
                            {(entry.headCode || '-')} - {(entry.headName || '-')}
                          </div>
                        </td>
                        <td className="px-3 py-2 text-xs text-gray-600 max-w-0">
                          <div className="truncate" title={entry.narration || ''}>
                            {entry.narration || '-'}
                          </div>
                        </td>
                        <td className="px-3 py-2 whitespace-nowrap text-xs text-purple-600 font-medium">
                          {entry.username || '-'}
                        </td>
                        <td className="px-3 py-2 whitespace-nowrap text-xs text-gray-500">
                          {entry.transactionTime ? formatTime(entry.transactionTime.toString()) : '-'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot className="bg-gray-50">
                    <tr>
                      <td colSpan={4} className="px-3 py-2 text-xs font-bold text-gray-900">
                        TOTAL
                      </td>
                      <td className="px-3 py-2 text-xs font-bold text-right text-blue-600">
                        ₹{formatCurrency((dayBookSBData?.totalReceipts || 0) + (dayBookSBData?.totalPayments || 0))}
                      </td>
                      <td colSpan={4} className="px-3 py-2 text-xs font-bold text-gray-900">
                        Transactions: {dayBookSBData?.totalTransactions || 0}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            ) : (
              <div className="text-center py-8">
                <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
                  <FileText className="w-6 h-6 text-gray-400" />
                </div>
                <h3 className="text-sm font-medium text-gray-900 mb-2">No SB Transactions</h3>
                <p className="text-xs text-gray-600 mb-3">
                  No savings bank transactions found for {selectedDate ? formatDate(selectedDate) : 'the selected date'}.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DayBookSB;