import React, { useState, useEffect } from 'react';
import { Radio, Card, Table, Space, Row, Col, message, DatePicker } from 'antd';
import { CalendarOutlined, PrinterOutlined, DesktopOutlined } from '@ant-design/icons';
import { apiService } from '../../../../../services/api';
import dayjs, { Dayjs } from 'dayjs';

interface CashBookData {
  key: string;
  code: string;
  headName: string;
  receipt: number;
  payment: number;
}

const CashBookMonthly: React.FC = () => {
  const [selectedMonth, setSelectedMonth] = useState<Dayjs | null>(dayjs('2015-04-01'));
  const [outputType, setOutputType] = useState<string>('screen');
  const [data, setData] = useState<CashBookData[]>([]);
  const [loading, setLoading] = useState<boolean>(false);

  useEffect(() => {
    fetchCashBookData();
  }, [selectedMonth]);

  const fetchCashBookData = async () => {
    if (!selectedMonth) return;
    setLoading(true);

    const month = selectedMonth.format('MMM');
    const year = selectedMonth.year();

    try {
      const response = await apiService.getCashBookMonthly(month, year);
      if (response.success && Array.isArray(response.data)) {
        setData(response.data);
      } else {
        setData([]);
      }
    } catch (error) {
      console.error('Error fetching cash book data:', error);
      message.error('Failed to fetch data');
      setData([]);
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => {
    if (data.length === 0) {
      message.warning('No data to print');
      return;
    }

    const { totalReceipt, totalPayment } = calculateTotals();

    const printContent = `
      <html>
        <head>
          <title>Cash Book Monthly Report</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 20px; font-size: 14px; }
            .header { text-align: center; margin-bottom: 20px; }
            .org-name { font-size: 20px; font-weight: bold; margin-bottom: 5px; }
            .report-title { font-size: 16px; font-weight: bold; text-decoration: underline; margin-bottom: 20px; }
            .info-row { margin-bottom: 20px; text-align: center; font-weight: bold; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th, td { border: 1px solid #000; padding: 6px 8px; text-align: left; font-size: 12px; }
            th { background-color: #f0f0f0; }
            .text-right { text-align: right; }
            .text-center { text-align: center; }
            .footer { margin-top: 40px; display: flex; justify-content: space-between; padding-top: 20px; }
            .signature { border-top: 1px solid #000; padding-top: 5px; width: 150px; text-align: center; }
          </style>
        </head>
        <body>
          <div class="header">
            <div class="org-name">Employee Cooperative Credit Society</div>
            <div class="report-title">CASH BOOK MONTHLY REPORT</div>
          </div>

          <div class="info-row">
            For the Month of: ${selectedMonth?.format('MMMM YYYY') || '-'}
          </div>

          <table>
            <thead>
              <tr>
                <th style="width: 100px;">Code</th>
                <th>Head Name</th>
                <th class="text-right" style="width: 150px;">Receipt (₹)</th>
                <th class="text-right" style="width: 150px;">Payment (₹)</th>
              </tr>
            </thead>
            <tbody>
              ${data.map(item => `
                <tr>
                  <td>${item.code || '-'}</td>
                  <td>${item.headName || '-'}</td>
                  <td class="text-right">${item.receipt > 0 ? item.receipt.toFixed(2) : '-'}</td>
                  <td class="text-right">${item.payment > 0 ? item.payment.toFixed(2) : '-'}</td>
                </tr>
              `).join('')}
              <tr style="font-weight: bold; background-color: #f9f9f9;">
                <td colspan="2" class="text-right">TOTAL</td>
                <td class="text-right">${totalReceipt.toFixed(2)}</td>
                <td class="text-right">${totalPayment.toFixed(2)}</td>
              </tr>
            </tbody>
          </table>

          <div class="footer">
            <div class="signature">Prepared By</div>
            <div class="signature">Checked By</div>
            <div class="signature">Authorized Signatory</div>
          </div>
        </body>
      </html>
    `;

    try {
      const iframe = document.createElement('iframe');
      iframe.style.position = 'fixed';
      iframe.style.right = '0';
      iframe.style.bottom = '0';
      iframe.style.width = '0';
      iframe.style.height = '0';
      iframe.style.border = '0';
      document.body.appendChild(iframe);

      const iframeDoc = iframe.contentWindow?.document;
      if (iframeDoc) {
        iframeDoc.open();
        iframeDoc.write(printContent);
        iframeDoc.close();

        setTimeout(() => {
          iframe.contentWindow?.focus();
          iframe.contentWindow?.print();
          setTimeout(() => {
            document.body.removeChild(iframe);
          }, 1000);
        }, 500);
      }
    } catch (error) {
      console.error('Print error:', error);
      message.error('Failed to print report');
    }
  };

  const calculateTotals = () => {
    const totalReceipt = data.reduce((sum, item) => sum + item.receipt, 0);
    const totalPayment = data.reduce((sum, item) => sum + item.payment, 0);
    return { totalReceipt, totalPayment };
  };

  const { totalReceipt, totalPayment } = calculateTotals();

  const columns = [
    {
      title: 'CODE',
      dataIndex: 'code',
      key: 'code',
      width: 120,
    },
    {
      title: 'HEAD NAME',
      dataIndex: 'headName',
      key: 'headName',
    },
    {
      title: 'RECEIPT',
      dataIndex: 'receipt',
      key: 'receipt',
      width: 150,
      align: 'right' as const,
      render: (value: number) => (
        <span className="text-green-600 font-semibold">
          {value > 0 ? `₹${value.toLocaleString('en-IN', { minimumFractionDigits: 2 })}` : '-'}
        </span>
      ),
    },
    {
      title: 'PAYMENT',
      dataIndex: 'payment',
      key: 'payment',
      width: 150,
      align: 'right' as const,
      render: (value: number) => (
        <span className="text-red-600 font-semibold">
          {value > 0 ? `₹${value.toLocaleString('en-IN', { minimumFractionDigits: 2 })}` : '-'}
        </span>
      ),
    },
  ];

  return (
    <div className="h-screen flex flex-col overflow-auto bg-slate-50 p-3">
      <div className="max-w-5xl mx-auto w-full">
        {/* Control Panel */}
        <Card className="mb-3 shadow-sm">
          <Row gutter={[12, 12]} align="middle">
            {/* Month Selection */}
            <Col xs={24} sm={12} md={8}>
              <div className="space-y-2">
                <label className="block text-sm font-medium text-slate-700">
                  <CalendarOutlined className="mr-2 text-blue-600" />
                  Select For the Month
                </label>
                <DatePicker
                  picker="month"
                  value={selectedMonth}
                  onChange={setSelectedMonth}
                  className="w-full"
                  format="MMM-YYYY"
                  allowClear={false}
                />
              </div>
            </Col>

            {/* Output Type Section */}
            <Col xs={24} sm={12} md={8}>
              <div className="space-y-2">
                <label className="block text-sm font-medium text-slate-700">
                  Output Type
                </label>
                <Radio.Group
                  value={outputType}
                  onChange={(e) => setOutputType(e.target.value)}
                >
                  <Space direction="horizontal" size="middle">
                    <Radio value="screen">
                      <DesktopOutlined className="mr-1 text-green-600" />
                      <span className="font-medium text-slate-700">Screen</span>
                    </Radio>
                    <Radio value="printer">
                      <PrinterOutlined className="mr-1 text-purple-600" />
                      <span className="font-medium text-slate-700">Printer</span>
                    </Radio>
                  </Space>
                </Radio.Group>
              </div>
            </Col>

            {/* Print Button */}
            <Col xs={24} sm={12} md={8}>
              <div className="space-y-2">
                <label className="block text-sm font-medium text-slate-700">
                  Actions
                </label>
                <button
                  onClick={handlePrint}
                  disabled={data.length === 0}
                  className={`w-full px-4 py-2 rounded font-medium flex items-center justify-center gap-2 ${data.length === 0
                    ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                    : 'bg-blue-600 text-white hover:bg-blue-700 active:bg-blue-800'
                    }`}
                >
                  <PrinterOutlined />
                  Print Report
                </button>
              </div>
            </Col>
          </Row>
        </Card>

        {/* Data Table */}
        <Card className="shadow">
          <div className="overflow-x-auto">
            <Table
              columns={columns}
              dataSource={data}
              pagination={false}
              scroll={{ x: 800 }}
              bordered
              size="small"
              loading={loading}
              summary={() => (
                data.length > 0 && (
                  <Table.Summary fixed>
                    <Table.Summary.Row style={{ backgroundColor: '#f0f0f0', fontWeight: 'bold' }}>
                      <Table.Summary.Cell index={0} colSpan={2} align="right">
                        <strong>TOTAL:</strong>
                      </Table.Summary.Cell>
                      <Table.Summary.Cell index={2} align="right">
                        <span className="text-green-600 font-bold">
                          ₹{totalReceipt.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                        </span>
                      </Table.Summary.Cell>
                      <Table.Summary.Cell index={3} align="right">
                        <span className="text-red-600 font-bold">
                          ₹{totalPayment.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                        </span>
                      </Table.Summary.Cell>
                    </Table.Summary.Row>
                  </Table.Summary>
                )
              )}
              locale={{
                emptyText: (
                  <div className="py-12 text-center">
                    <div className="space-y-3">
                      <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto">
                        <CalendarOutlined className="text-xl text-blue-600" />
                      </div>
                      <div className="space-y-1">
                        <h3 className="text-sm font-semibold text-slate-700">
                          No Monthly Cash Book Data
                        </h3>
                        <p className="text-xs text-slate-500 max-w-md mx-auto">
                          No cash book entries found for the selected month.
                          Monthly cash book data will appear here when available.
                        </p>
                      </div>
                    </div>
                  </div>
                )
              }}
            />
          </div>
        </Card>
      </div>
    </div>
  );
};

export default CashBookMonthly;
