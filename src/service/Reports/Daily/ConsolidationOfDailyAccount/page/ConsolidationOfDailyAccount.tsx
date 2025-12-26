import React, { useState, useEffect } from 'react';
import { DatePicker } from 'antd';
import {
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
  PieChart,
  Layers
} from 'lucide-react';
import { apiService } from '../../../../../services/api';
import dayjs from 'dayjs';

interface ConsolidationEntry {
  headCode: string;
  headName: string;
  receipts: number;
  payments: number;
  netAmount: number;
}

interface ConsolidationSummary {
  date: string;
  totalReceipts: number;
  totalPayments: number;
  netBalance: number;
  entries: ConsolidationEntry[];
  totalHeads: number;
}

const ConsolidationOfDailyAccount: React.FC = () => {
  const [selectedDate, setSelectedDate] = useState<dayjs.Dayjs>(dayjs());
  const [outputType, setOutputType] = useState<'screen' | 'printer'>('screen');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [consolidationData, setConsolidationData] = useState<ConsolidationSummary | null>(null);

  useEffect(() => {
    loadConsolidationData();
  }, [selectedDate]);

  const loadConsolidationData = async () => {
    if (!selectedDate) return;

    setIsLoading(true);
    setError(null);

    try {
      const formattedDate = selectedDate.format('YYYY-MM-DD');
      const response = await apiService.getConsolidationReport(formattedDate, outputType);
      console.log('Consolidation API Response:', response);

      if (response.success && response.data) {
        // Handle nested response structure: response.data.data.data
        const backendResponse = response.data;
        const actualData = backendResponse.data?.data || backendResponse.data || backendResponse;
        console.log('Processed consolidation data:', actualData);

        setConsolidationData({
          ...actualData,
          entries: actualData.entries || []
        });
      } else {
        setError(response.error || 'Failed to load consolidation data');
      }
    } catch (error) {
      setError('Failed to load consolidation data');
      console.error('Consolidation loading error:', error);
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

  const handlePrint = () => {
    try {
      const iframe = document.createElement('iframe');
      iframe.style.position = 'fixed';
      iframe.style.right = '0';
      iframe.style.bottom = '0';
      iframe.style.width = '0';
      iframe.style.height = '0';
      iframe.style.border = '0';
      document.body.appendChild(iframe);

      const content = generatePrintHTML();

      const styles = `
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif; padding: 20px; color: #333; }
          .print-header { text-align: center; margin-bottom: 20px; border-bottom: 2px solid #000; padding-bottom: 10px; }
          .print-header h2 { margin: 5px 0; font-size: 20px; font-weight: bold; }
          .print-summary { display: flex; justify-content: space-between; margin: 15px 0; padding: 10px; border: 1px solid #000; background-color: #f9f9f9; }
          .print-table { width: 100%; border-collapse: collapse; margin: 15px 0; }
          .print-table th, .print-table td { border: 1px solid #000; padding: 6px; font-size: 10px; text-align: left; }
          .print-table th { background-color: #f0f0f0 !important; font-weight: bold; }
          .print-footer { margin-top: 30px; text-align: center; font-size: 9px; border-top: 1px solid #ccc; padding-top: 10px; color: #666; }
          @page { size: auto; margin: 10mm; }
          @media print {
            .print-table th { background-color: #f0f0f0 !important; -webkit-print-color-adjust: exact; }
          }
        </style>
      `;

      const iframeDoc = iframe.contentWindow?.document;
      if (iframeDoc) {
        iframeDoc.open();
        iframeDoc.write('<html><head><title>Consolidation Report</title>' + styles + '</head><body>' + content + '</body></html>');
        iframeDoc.close();

        setTimeout(() => {
          iframe.contentWindow?.focus();
          iframe.contentWindow?.print();
          setTimeout(() => {
            document.body.removeChild(iframe);
          }, 1000);
        }, 300);
      }
    } catch (error) {
      console.error('Print error:', error);
      setError('Failed to print report. Please try again.');
    }
  };

  const generatePrintHTML = (): string => {
    const currentDate = dayjs().format('DD-MMM-YYYY HH:mm:ss');
    const reportDate = selectedDate ? selectedDate.format('DD-MMM-YYYY') : 'N/A';

    let tableRows = '';
    if (consolidationData?.entries) {
      tableRows = consolidationData.entries.map(entry => `
        <tr>
          <td>${entry.headCode || '-'}</td>
          <td>${entry.headName || '-'}</td>
          <td style="text-align: right;">₹${formatCurrency(entry.receipts || 0)}</td>
          <td style="text-align: right;">₹${formatCurrency(entry.payments || 0)}</td>
          <td style="text-align: right; ${entry.netAmount >= 0 ? 'color: green;' : 'color: red;'}">₹${formatCurrency(Math.abs(entry.netAmount || 0))}</td>
        </tr>
      `).join('');
    }

    return `
      <div class="print-header">
        <h2>Consolidation Of Daily Accounts</h2>
        <p>Date: ${reportDate}</p>
      </div>

      ${consolidationData ? `
        <div class="print-summary">
          <div>
            <strong>Total Receipts</strong><br>
            ₹${formatCurrency(consolidationData.totalReceipts || 0)}
          </div>
          <div>
            <strong>Total Payments</strong><br>
            ₹${formatCurrency(consolidationData.totalPayments || 0)}
          </div>
          <div>
            <strong>Net Balance</strong><br>
            ₹${formatCurrency(consolidationData.netBalance || 0)}
          </div>
          <div>
            <strong>Total Heads</strong><br>
            ${consolidationData.totalHeads || 0}
          </div>
        </div>

        ${consolidationData.entries && consolidationData.entries.length > 0 ? `
          <table class="print-table">
            <thead>
              <tr>
                <th>Head Code</th>
                <th>Head Name</th>
                <th>Receipts</th>
                <th>Payments</th>
                <th>Net Amount</th>
              </tr>
            </thead>
            <tbody>
              ${tableRows}
            </tbody>
            <tfoot>
              <tr>
                <td colspan="2">TOTAL</td>
                <td style="text-align: right;">₹${formatCurrency(consolidationData.totalReceipts || 0)}</td>
                <td style="text-align: right;">₹${formatCurrency(consolidationData.totalPayments || 0)}</td>
                <td style="text-align: right;">₹${formatCurrency(consolidationData.netBalance || 0)}</td>
              </tr>
            </tfoot>
          </table>
        ` : `
          <div style="text-align: center; padding: 40px; font-style: italic;">
            No consolidation data found for ${reportDate}
          </div>
        `}
      ` : `
        <div style="text-align: center; padding: 40px; font-style: italic;">
          No data available. Please load the report first.
        </div>
      `}

      <div class="print-footer">
        <p>Generated on: ${currentDate}</p>
        <p>Consolidation Of Daily Accounts Report</p>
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
              <div className="p-1 bg-blue-100 rounded">
                <Layers className="w-4 h-4 text-blue-600" />
              </div>
              <div>
                <h1 className="text-lg font-semibold text-gray-900">Consolidation Of Daily Accounts</h1>
                <p className="text-xs text-gray-600">Summary report grouped by account heads</p>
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
              <DatePicker
                value={selectedDate}
                onChange={(date) => date && setSelectedDate(date)}
                className="w-full"
                format="DD-MMM-YYYY"
                size="large"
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
                onClick={loadConsolidationData}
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
        {consolidationData && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 mb-3 no-print">
            <div className="bg-white rounded shadow-sm border border-gray-200 p-2">
              <div className="flex items-center gap-2">
                <div className="p-1 bg-green-100 rounded">
                  <TrendingUp className="w-3 h-3 text-green-600" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-medium text-gray-600 truncate">Total Receipts</p>
                  <p className="text-sm font-bold text-green-600 truncate">₹{formatCurrency(consolidationData?.totalReceipts || 0)}</p>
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
                  <p className="text-sm font-bold text-red-600 truncate">₹{formatCurrency(consolidationData?.totalPayments || 0)}</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded shadow-sm border border-gray-200 p-2">
              <div className="flex items-center gap-2">
                <div className="p-1 bg-blue-100 rounded">
                  <DollarSign className="w-3 h-3 text-blue-600" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-medium text-gray-600 truncate">Net Balance</p>
                  <p className="text-sm font-bold text-blue-600 truncate">₹{formatCurrency(consolidationData?.netBalance || 0)}</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded shadow-sm border border-gray-200 p-2">
              <div className="flex items-center gap-2">
                <div className="p-1 bg-purple-100 rounded">
                  <PieChart className="w-3 h-3 text-purple-600" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-medium text-gray-600 truncate">Total Heads</p>
                  <p className="text-sm font-bold text-purple-600 truncate">{consolidationData?.totalHeads || 0}</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Consolidation Table */}
        <div className="bg-white rounded shadow-sm border border-gray-200 overflow-hidden">
          <div className="p-3">
            <h3 className="text-sm font-semibold text-gray-900 mb-2">Account Head Consolidation</h3>

            {isLoading ? (
              <div className="flex items-center justify-center py-8">
                <RefreshCw className="w-5 h-5 animate-spin text-blue-600" />
                <span className="ml-2 text-sm text-gray-600">Loading consolidation data...</span>
              </div>
            ) : consolidationData && consolidationData.entries && consolidationData.entries.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                        Head Code
                      </th>
                      <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                        Head Name
                      </th>
                      <th className="px-3 py-2 text-right text-xs font-medium text-gray-500 uppercase">
                        Receipts
                      </th>
                      <th className="px-3 py-2 text-right text-xs font-medium text-gray-500 uppercase">
                        Payments
                      </th>
                      <th className="px-3 py-2 text-right text-xs font-medium text-gray-500 uppercase">
                        Net Amount
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {(consolidationData.entries || []).map((entry, index) => (
                      <tr key={index} className="hover:bg-gray-50">
                        <td className="px-3 py-2 whitespace-nowrap text-xs font-medium text-blue-600">
                          {entry.headCode || '-'}
                        </td>
                        <td className="px-3 py-2 text-xs text-gray-900 max-w-0">
                          <div className="truncate" title={entry.headName || ''}>
                            {entry.headName || '-'}
                          </div>
                        </td>
                        <td className="px-3 py-2 whitespace-nowrap text-xs text-right">
                          <span className="font-semibold text-green-600">
                            ₹{formatCurrency(entry.receipts || 0)}
                          </span>
                        </td>
                        <td className="px-3 py-2 whitespace-nowrap text-xs text-right">
                          <span className="font-semibold text-red-600">
                            ₹{formatCurrency(entry.payments || 0)}
                          </span>
                        </td>
                        <td className="px-3 py-2 whitespace-nowrap text-xs text-right">
                          <span className={`font-semibold ${entry.netAmount >= 0 ? 'text-green-600' : 'text-red-600'
                            }`}>
                            ₹{formatCurrency(Math.abs(entry.netAmount || 0))}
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
                        ₹{formatCurrency(consolidationData?.totalReceipts || 0)}
                      </td>
                      <td className="px-3 py-2 text-xs font-bold text-right text-red-600">
                        ₹{formatCurrency(consolidationData?.totalPayments || 0)}
                      </td>
                      <td className="px-3 py-2 text-xs font-bold text-right text-blue-600">
                        ₹{formatCurrency(consolidationData?.netBalance || 0)}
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
                <h3 className="text-sm font-medium text-gray-900 mb-2">No Consolidation Data</h3>
                <p className="text-xs text-gray-600 mb-3">
                  No account consolidation found for {selectedDate ? selectedDate.format('DD-MMM-YYYY') : 'the selected date'}.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ConsolidationOfDailyAccount;
