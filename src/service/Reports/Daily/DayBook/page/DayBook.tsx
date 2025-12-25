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
  Users
} from 'lucide-react';
import { apiService } from '../../../../../services/api';

interface DayBookEntry {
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

interface DayBookSummary {
  date: string;
  totalReceipts: number;
  totalPayments: number;
  netBalance: number;
  openingBalance: number;
  closingBalance: number;
  entries: DayBookEntry[];
  totalTransactions: number;
}

const DayBook: React.FC = () => {
  const [selectedDate, setSelectedDate] = useState<string>(
    new Date().toISOString().split('T')[0] || ''
  );
  const [outputType, setOutputType] = useState<'screen' | 'printer'>('screen');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dayBookData, setDayBookData] = useState<DayBookSummary | null>(null);

  useEffect(() => {
    loadDayBookData();
  }, [selectedDate]);

  const loadDayBookData = async () => {
    if (!selectedDate) return;

    setIsLoading(true);
    setError(null);

    try {
      const response = await apiService.getDayBookReport(selectedDate, outputType);
      console.log('Day Book API Response:', response);
      
      if (response.success && response.data) {
        // Handle response structure: response.data contains the actual day book data
        let dayBookInfo = response.data;
        
        // The API returns nested structure: response.data.data contains the actual data
        if (dayBookInfo.data && typeof dayBookInfo.data === 'object') {
          dayBookInfo = dayBookInfo.data;
        }
        console.log('Processed day book data:', dayBookInfo);
        
        setDayBookData({
          date: dayBookInfo.date,
          totalReceipts: dayBookInfo.totalReceipts || 0,
          totalPayments: dayBookInfo.totalPayments || 0,
          netBalance: dayBookInfo.netBalance || 0,
          openingBalance: dayBookInfo.openingBalance || 0,
          closingBalance: dayBookInfo.closingBalance || 0,
          totalTransactions: dayBookInfo.totalTransactions || 0,
          entries: dayBookInfo.entries || []
        });
      } else {
        setError(response.error || 'Failed to load day book data');
      }
    } catch (error) {
      setError('Failed to load day book data');
      console.error('Day book loading error:', error);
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

  const formatTime = (dateString: string): string => {
    return new Date(dateString).toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit'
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
    if (dayBookData?.entries) {
      tableRows = dayBookData.entries.map(entry => `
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
        <h2>Day Book</h2>
        <p>Date: ${reportDate}</p>
      </div>

      ${dayBookData ? `
        <div class="print-summary">
          <div>
            <strong>Opening Balance</strong><br>
            ₹${formatCurrency(dayBookData.openingBalance || 0)}
          </div>
          <div>
            <strong>Total Receipts</strong><br>
            ₹${formatCurrency(dayBookData.totalReceipts || 0)}
          </div>
          <div>
            <strong>Total Payments</strong><br>
            ₹${formatCurrency(dayBookData.totalPayments || 0)}
          </div>
          <div>
            <strong>Closing Balance</strong><br>
            ₹${formatCurrency(dayBookData.closingBalance || 0)}
          </div>
          <div>
            <strong>Total Transactions</strong><br>
            ${dayBookData.totalTransactions || 0}
          </div>
        </div>

        ${dayBookData.entries && dayBookData.entries.length > 0 ? `
          <table class="print-table">
            <thead>
              <tr>
                <th>MB No</th>
                <th>Member Name</th>
                <th>Voucher</th>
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
                <td style="text-align: right;">₹${formatCurrency(dayBookData.totalReceipts + dayBookData.totalPayments || 0)}</td>
                <td colspan="5">Net: ₹${formatCurrency(dayBookData.netBalance || 0)}</td>
              </tr>
            </tfoot>
          </table>
        ` : `
          <div style="text-align: center; padding: 40px; font-style: italic;">
            No transactions found for ${reportDate}
          </div>
        `}
      ` : `
        <div style="text-align: center; padding: 40px; font-style: italic;">
          No data available. Please load the report first.
        </div>
      `}

      <div class="print-footer">
        <p>Generated on: ${currentDate}</p>
        <p>Trust Nagpur - Day Book Report</p>
      </div>
    `;
  };

  return (
    <div className="h-screen bg-gray-50 p-2 overflow-auto">
      <div className="max-w-full mx-auto">
        {/* Screen Header */}
        <div className="bg-white rounded shadow-sm border border-gray-200 p-3 mb-3 no-print">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-2">
              <div className="p-1 bg-blue-100 rounded">
                <BookOpen className="w-4 h-4 text-blue-600" />
              </div>
              <div>
                <h1 className="text-lg font-semibold text-gray-900">Day Book</h1>
                <p className="text-xs text-gray-600">Daily transaction summary with member details</p>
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

        {/* Compact Controls */}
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
                onClick={loadDayBookData}
                disabled={isLoading}
                className="flex items-center gap-1 px-3 py-1.5 text-sm bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50 w-full justify-center"
              >
                {isLoading ? (
                  <RefreshCw className="w-3 h-3 animate-spin" />
                ) : (
                  <Eye className="w-3 h-3" />
                )}
                Load Report
              </button>
            </div>
          </div>
        </div>

        {/* Status Messages */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded p-2 mb-2 no-print">
            <div className="flex items-center gap-1">
              <AlertCircle className="w-4 h-4 text-red-600" />
              <span className="text-sm text-red-800">{error}</span>
            </div>
          </div>
        )}

        {/* Summary Cards */}
        {dayBookData && (
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-2 mb-3 no-print">
            <div className="bg-white rounded shadow-sm border border-gray-200 p-2">
              <div className="flex items-center gap-2">
                <div className="p-1 bg-blue-100 rounded">
                  <Calculator className="w-3 h-3 text-blue-600" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-medium text-gray-600 truncate">Opening Balance</p>
                  <p className="text-sm font-bold text-gray-900 truncate">₹{formatCurrency(dayBookData?.openingBalance || 0)}</p>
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
                  <p className="text-sm font-bold text-green-600 truncate">₹{formatCurrency(dayBookData?.totalReceipts || 0)}</p>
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
                  <p className="text-sm font-bold text-red-600 truncate">₹{formatCurrency(dayBookData?.totalPayments || 0)}</p>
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
                  <p className="text-sm font-bold text-purple-600 truncate">₹{formatCurrency(dayBookData?.closingBalance || 0)}</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded shadow-sm border border-gray-200 p-2">
              <div className="flex items-center gap-2">
                <div className="p-1 bg-orange-100 rounded">
                  <Users className="w-3 h-3 text-orange-600" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-medium text-gray-600 truncate">Total Transactions</p>
                  <p className="text-sm font-bold text-orange-600 truncate">{dayBookData?.totalTransactions || 0}</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Day Book Table */}
        <div className="bg-white rounded shadow-sm border border-gray-200 overflow-hidden">
          <div className="p-3">
            <h3 className="text-sm font-semibold text-gray-900 mb-2">Transaction Details</h3>
            
            {isLoading ? (
              <div className="flex items-center justify-center py-8">
                <RefreshCw className="w-5 h-5 animate-spin text-blue-600" />
                <span className="ml-2 text-sm text-gray-600">Loading day book data...</span>
              </div>
            ) : dayBookData && dayBookData.entries && dayBookData.entries.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">MB No</th>
                      <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">Member Name</th>
                      <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">Voucher</th>
                      <th className="px-3 py-2 text-center text-xs font-medium text-gray-500 uppercase">Type</th>
                      <th className="px-3 py-2 text-right text-xs font-medium text-gray-500 uppercase">Amount</th>
                      <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">Head</th>
                      <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">Narration</th>
                      <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">User</th>
                      <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">Time</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {(dayBookData.entries || []).map((entry, index) => (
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
                        TOTAL ({dayBookData.totalTransactions} transactions)
                      </td>
                      <td className="px-3 py-2 text-xs font-bold text-right text-blue-600">
                        ₹{formatCurrency((dayBookData?.totalReceipts || 0) + (dayBookData?.totalPayments || 0))}
                      </td>
                      <td colSpan={4} className="px-3 py-2 text-xs font-bold text-purple-600">
                        Net Balance: ₹{formatCurrency(dayBookData?.netBalance || 0)}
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
                <h3 className="text-sm font-medium text-gray-900 mb-2">No Day Book Entries</h3>
                <p className="text-xs text-gray-600 mb-3">
                  No transactions found for {selectedDate ? formatDate(selectedDate) : 'the selected date'}.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DayBook;