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
  Calculator
} from 'lucide-react';
import { apiService } from '../../../../../services/api';

interface CashBookEntry {
  code: string;
  headName: string;
  receipt: number;
  payment: number;
  balance?: number;
}

interface CashBookSummary {
  date: string;
  totalReceipts: number;
  totalPayments: number;
  netBalance: number;
  openingBalance: number;
  closingBalance: number;
  entries: CashBookEntry[];
}



const CashBook: React.FC = () => {
  const [selectedDate, setSelectedDate] = useState<string>(
    new Date().toISOString().split('T')[0] || ''
  );
  const [outputType, setOutputType] = useState<'screen' | 'printer'>('screen');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [cashBookData, setCashBookData] = useState<CashBookSummary | null>(null);


  useEffect(() => {
    loadCashBookData();
  }, [selectedDate]);

  const loadCashBookData = async () => {
    if (!selectedDate) return;

    setIsLoading(true);
    setError(null);

    try {
      const response = await apiService.getCashBookReport(selectedDate, outputType);
      console.log('Cash Book API Response:', response);
      
      if (response.success && response.data) {
        // Handle response structure: response.data contains the actual cash book data
        let cashBookInfo = response.data;
        
        // The API returns nested structure: response.data.data contains the actual data
        if (cashBookInfo.data && typeof cashBookInfo.data === 'object') {
          cashBookInfo = cashBookInfo.data;
        }
        console.log('Processed cash book data:', cashBookInfo);
        
        setCashBookData({
          date: cashBookInfo.date,
          totalReceipts: cashBookInfo.totalReceipts || 0,
          totalPayments: cashBookInfo.totalPayments || 0,
          netBalance: cashBookInfo.netBalance || 0,
          openingBalance: cashBookInfo.openingBalance || 0,
          closingBalance: cashBookInfo.closingBalance || 0,
          entries: cashBookInfo.entries || []
        });
      } else {
        setError(response.error || 'Failed to load cash book data');
      }
    } catch (error) {
      setError('Failed to load cash book data');
      console.error('Cash book loading error:', error);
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

  const handlePrint = () => {
    try {
      // Create a temporary print container
      const printContainer = document.createElement('div');
      printContainer.innerHTML = generatePrintHTML();
      printContainer.style.display = 'none';
      document.body.appendChild(printContainer);

      // Add print styles to the document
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
          
          /* Print-specific styles */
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

      // Add print-content class to the container
      printContainer.className = 'print-content';

      // Trigger print
      window.print();

      // Clean up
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
    if (cashBookData?.entries) {
      tableRows = cashBookData.entries.map(entry => `
        <tr>
          <td>${entry.code}</td>
          <td>${entry.headName}</td>
          <td style="text-align: right;">${entry.receipt > 0 ? '₹' + formatCurrency(entry.receipt) : '-'}</td>
          <td style="text-align: right;">${entry.payment > 0 ? '₹' + formatCurrency(entry.payment) : '-'}</td>
          <td style="text-align: right;">₹${formatCurrency(entry.receipt - entry.payment)}</td>
        </tr>
      `).join('');
    }

    return `
      <div class="print-header">
        <h1>Trust Nagpur</h1>
        <h2>Cash Book (Receiptwise Rough)</h2>
        <p>Date: ${reportDate}</p>
      </div>

      ${cashBookData ? `
        <div class="print-summary">
          <div>
            <strong>Opening Balance</strong><br>
            ₹${formatCurrency(cashBookData.openingBalance || 0)}
          </div>
          <div>
            <strong>Total Receipts</strong><br>
            ₹${formatCurrency(cashBookData.totalReceipts || 0)}
          </div>
          <div>
            <strong>Total Payments</strong><br>
            ₹${formatCurrency(cashBookData.totalPayments || 0)}
          </div>
          <div>
            <strong>Closing Balance</strong><br>
            ₹${formatCurrency(cashBookData.closingBalance || 0)}
          </div>
        </div>

        ${cashBookData.entries && cashBookData.entries.length > 0 ? `
          <table class="print-table">
            <thead>
              <tr>
                <th>Code</th>
                <th>Head Name</th>
                <th>Receipt</th>
                <th>Payment</th>
                <th>Balance</th>
              </tr>
            </thead>
            <tbody>
              ${tableRows}
            </tbody>
            <tfoot>
              <tr>
                <td colspan="2">TOTAL</td>
                <td style="text-align: right;">₹${formatCurrency(cashBookData.totalReceipts || 0)}</td>
                <td style="text-align: right;">₹${formatCurrency(cashBookData.totalPayments || 0)}</td>
                <td style="text-align: right;">₹${formatCurrency(cashBookData.netBalance || 0)}</td>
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
        <p>Trust Nagpur - Cash Book Report</p>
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
                <h1 className="text-lg font-semibold text-gray-900">Cash Book (Receiptwise Rough)</h1>
                <p className="text-xs text-gray-600">Daily transactions and balances</p>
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
                onClick={loadCashBookData}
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



        {/* Compact Status Messages */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded p-2 mb-2 no-print">
            <div className="flex items-center gap-1">
              <AlertCircle className="w-4 h-4 text-red-600" />
              <span className="text-sm text-red-800">{error}</span>
            </div>
          </div>
        )}







        {/* Compact Summary Cards */}
        {cashBookData && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 mb-3 no-print">
            <div className="bg-white rounded shadow-sm border border-gray-200 p-2">
              <div className="flex items-center gap-2">
                <div className="p-1 bg-blue-100 rounded">
                  <Calculator className="w-3 h-3 text-blue-600" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-medium text-gray-600 truncate">Opening Balance</p>
                  <p className="text-sm font-bold text-gray-900 truncate">₹{formatCurrency(cashBookData?.openingBalance || 0)}</p>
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
                  <p className="text-sm font-bold text-green-600 truncate">₹{formatCurrency(cashBookData?.totalReceipts || 0)}</p>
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
                  <p className="text-sm font-bold text-red-600 truncate">₹{formatCurrency(cashBookData?.totalPayments || 0)}</p>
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
                  <p className="text-sm font-bold text-purple-600 truncate">₹{formatCurrency(cashBookData?.closingBalance || 0)}</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Compact Cash Book Table */}
        <div className="bg-white rounded shadow-sm border border-gray-200 overflow-hidden">
          <div className="p-3">
            <h3 className="text-sm font-semibold text-gray-900 mb-2">Transaction Details</h3>
            
            {isLoading ? (
              <div className="flex items-center justify-center py-8">
                <RefreshCw className="w-5 h-5 animate-spin text-blue-600" />
                <span className="ml-2 text-sm text-gray-600">Loading cash book data...</span>
              </div>
            ) : cashBookData && cashBookData.entries && cashBookData.entries.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                        Code
                      </th>
                      <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                        Head Name
                      </th>
                      <th className="px-3 py-2 text-right text-xs font-medium text-gray-500 uppercase">
                        Receipt
                      </th>
                      <th className="px-3 py-2 text-right text-xs font-medium text-gray-500 uppercase">
                        Payment
                      </th>
                      <th className="px-3 py-2 text-right text-xs font-medium text-gray-500 uppercase">
                        Balance
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {(cashBookData.entries || []).map((entry, index) => (
                      <tr key={index} className="hover:bg-gray-50">
                        <td className="px-3 py-2 whitespace-nowrap text-xs font-medium text-gray-900">
                          {entry.code}
                        </td>
                        <td className="px-3 py-2 text-xs text-gray-900 max-w-0">
                          <div className="truncate" title={entry.headName}>
                            {entry.headName}
                          </div>
                        </td>
                        <td className="px-3 py-2 whitespace-nowrap text-xs text-right">
                          {entry.receipt > 0 ? (
                            <span className="text-green-600 font-semibold">
                              ₹{formatCurrency(entry.receipt)}
                            </span>
                          ) : (
                            <span className="text-gray-400">-</span>
                          )}
                        </td>
                        <td className="px-3 py-2 whitespace-nowrap text-xs text-right">
                          {entry.payment > 0 ? (
                            <span className="text-red-600 font-semibold">
                              ₹{formatCurrency(entry.payment)}
                            </span>
                          ) : (
                            <span className="text-gray-400">-</span>
                          )}
                        </td>
                        <td className="px-3 py-2 whitespace-nowrap text-xs text-right font-medium">
                          <span className={entry.receipt - entry.payment >= 0 ? 'text-green-600' : 'text-red-600'}>
                            ₹{formatCurrency(entry.receipt - entry.payment)}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot className="bg-gray-50">
                    <tr>
                      <td colSpan={2} className="px-3 py-2 text-xs font-bold text-gray-900">
                        TOTAL
                      </td>
                      <td className="px-3 py-2 text-xs font-bold text-right text-green-600">
                        ₹{formatCurrency(cashBookData?.totalReceipts || 0)}
                      </td>
                      <td className="px-3 py-2 text-xs font-bold text-right text-red-600">
                        ₹{formatCurrency(cashBookData?.totalPayments || 0)}
                      </td>
                      <td className="px-3 py-2 text-xs font-bold text-right text-purple-600">
                        ₹{formatCurrency(cashBookData?.netBalance || 0)}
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
                <h3 className="text-sm font-medium text-gray-900 mb-2">No Cash Book Entries</h3>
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

export default CashBook;
