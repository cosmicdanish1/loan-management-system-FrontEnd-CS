import React, { useState, useEffect } from 'react';
import { Card, Row, Col, Table, message, Button, DatePicker, Space, Select } from 'antd';
import { PrinterOutlined, CalendarOutlined, DollarOutlined } from '@ant-design/icons';
import dayjs, { Dayjs } from 'dayjs';
import { apiService } from '../../../../../services/api';

const { Option } = Select;

interface LoanRecord {
  key: string;
  mbno: string;
  memberName: string;
  designation: string;
  department: string;
  loanType: string;
  loanCaseNo: string;
  loanAmount: number;
  installmentAmount: number;
  numberOfInstallments: number;
  purpose: string;
  disbursementDate: string;
}

interface LoanType {
  code: string;
  name: string;
}

const NewLoanDisbursed: React.FC = () => {
  const [data, setData] = useState<LoanRecord[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [fromDate, setFromDate] = useState<Dayjs | null>(dayjs().startOf('month'));
  const [loanTypes, setLoanTypes] = useState<LoanType[]>([]);
  const [selectedLoanType, setSelectedLoanType] = useState<string>('');

  useEffect(() => {
    fetchLoanTypes();
  }, []);

  const fetchLoanTypes = async () => {
    try {
      const response = await apiService.getLoanTypes();
      if (response.success && Array.isArray(response.data)) {
        setLoanTypes(response.data);
      }
    } catch (error) {
      console.error('Error fetching loan types:', error);
    }
  };

  const fetchLoanData = async () => {
    if (!fromDate) {
      message.warning('Please select a from date');
      return;
    }

    setLoading(true);
    try {
      const response = await apiService.getNewLoanDisbursed(
        fromDate.format('YYYY-MM-DD'),
        selectedLoanType || undefined
      );

      if (response.success && Array.isArray(response.data)) {
        setData(response.data);
      } else {
        setData([]);
        message.error('Failed to fetch loan data');
      }
    } catch (error) {
      console.error('Error fetching loan data:', error);
      message.error('Failed to fetch loan data');
      setData([]);
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = async () => {
    if (data.length === 0) {
      message.warning('No data to print');
      return;
    }

    const { totalAmount } = calculateTotals();
    const hide = message.loading('Preparing print document...', 0);

    // Yield to let UI update
    await new Promise(resolve => setTimeout(resolve, 100));

    const printContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>New Loan Disbursed Report</title>
          <style>
            @page { size: A4; margin: 10mm; }
            body { font-family: "Segoe UI", Arial, sans-serif; margin: 0; font-size: 9px; }
            .header { text-align: center; margin-bottom: 20px; }
            .org-name { font-size: 16px; font-weight: bold; margin-bottom: 5px; }
            .report-title { font-size: 14px; font-weight: bold; text-decoration: underline; margin-bottom: 10px; }
            .info-row { margin-bottom: 10px; text-align: left; font-weight: bold; font-size: 10px; }
            table { width: 100%; border-collapse: collapse; }
            th, td { border: 1px solid #ccc; padding: 4px; text-align: left; vertical-align: top; }
            th { background-color: #f0f0f0; font-weight: bold; font-size: 9px; -webkit-print-color-adjust: exact; }
            .text-right { text-align: right; }
            .text-center { text-align: center; }
            .footer { margin-top: 20px; display: flex; justify-content: space-between; page-break-inside: avoid; }
            .signature { border-top: 1px solid #000; padding-top: 5px; width: 120px; text-align: center; }
            tr { break-inside: avoid; page-break-inside: avoid; }
          </style>
        </head>
        <body>
          <div class="header">
            <div class="org-name">Employee Cooperative Credit Society</div>
            <div class="report-title">NEW LOAN DISBURSED REPORT</div>
          </div>

          <div class="info-row">
            From Date: ${fromDate?.format('DD-MMM-YYYY')} <br/>
            ${selectedLoanType ? `Loan Type: ${selectedLoanType} <br/>` : ''}
            Total Records: ${data.length}
          </div>

          <table>
            <thead>
              <tr>
                <th style="width: 25px;">#</th>
                <th style="width: 60px;">Date</th>
                <th>Member Details</th>
                <th>Position</th>
                <th>Loan Details</th>
                <th class="text-right">Amount</th>
                <th class="text-right">Repayment</th>
              </tr>
            </thead>
            <tbody>
              ${data.map((item, index) => `
                <tr>
                  <td class="text-center">${index + 1}</td>
                  <td>${dayjs(item.disbursementDate).format('DD-MMM-YYYY')}</td>
                  <td>
                    <b>${item.memberName}</b> <br/>
                    ID: ${item.mbno}
                  </td>
                  <td>
                    ${item.designation || '-'} <br/>
                    <small>${item.department || '-'}</small>
                  </td>
                  <td>
                    <b>${item.loanType}</b> <br/>
                    Case: ${item.loanCaseNo}
                    ${item.purpose ? `<br/><small>(${item.purpose})</small>` : ''}
                  </td>
                  <td class="text-right">₹${item.loanAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                  <td class="text-right">
                    ₹${item.installmentAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}<br/>
                    x ${item.numberOfInstallments} Inst
                  </td>
                </tr>
              `).join('')}
              <tr style="font-weight: bold; background-color: #f9f9f9;">
                <td colspan="5" class="text-right">TOTAL</td>
                <td class="text-right">${totalAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                <td></td>
              </tr>
            </tbody>
          </table>

          <div class="footer">
            <div class="signature">Prepared By</div>
            <div class="signature">Secretary</div>
            <div class="signature">Chairman</div>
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
      iframe.style.visibility = 'hidden';
      document.body.appendChild(iframe);

      const iframeDoc = iframe.contentWindow?.document;
      if (iframeDoc) {
        iframeDoc.open();
        iframeDoc.write(printContent);
        iframeDoc.close();

        // Dynamic wait time: Base 1s + 2ms per record.
        const renderTime = Math.min(5000, 1000 + (data.length * 0.5));

        setTimeout(() => {
          hide();
          try {
            iframe.contentWindow?.focus();
            iframe.contentWindow?.print();
          } catch (e) {
            console.error(e);
            message.error("Print dialog failed to open.");
          }

          setTimeout(() => {
            document.body.removeChild(iframe);
          }, 60000); // 1 minute cleanup timeout
        }, renderTime);
      }
    } catch (error) {
      hide();
      console.error('Print error:', error);
      message.error('Failed to print report');
    }
  };

  const calculateTotals = () => {
    const totalAmount = data.reduce((sum, item) => sum + item.loanAmount, 0);
    return { totalAmount };
  };

  const { totalAmount } = calculateTotals();

  const columns = [
    {
      title: 'DATE',
      dataIndex: 'disbursementDate',
      key: 'disbursementDate',
      width: 120,
      render: (date: string) => dayjs(date).format('DD-MMM-YYYY'),
    },
    {
      title: 'MEMBER NO',
      dataIndex: 'mbno',
      key: 'mbno',
      width: 100,
    },
    {
      title: 'MEMBER NAME',
      dataIndex: 'memberName',
      key: 'memberName',
      width: 200,
    },
    {
      title: 'DESIGNATION',
      dataIndex: 'designation',
      key: 'designation',
      width: 150,
    },
    {
      title: 'LOAN TYPE',
      dataIndex: 'loanType',
      key: 'loanType',
      width: 100,
    },
    {
      title: 'CASE NO',
      dataIndex: 'loanCaseNo',
      key: 'loanCaseNo',
      width: 100,
    },
    {
      title: 'LOAN AMOUNT',
      dataIndex: 'loanAmount',
      key: 'loanAmount',
      width: 150,
      align: 'right' as const,
      render: (value: number) => (
        <span className="text-green-600 font-semibold">
          ₹{value.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
        </span>
      ),
    },
    {
      title: 'EMI',
      dataIndex: 'installmentAmount',
      key: 'installmentAmount',
      width: 120,
      align: 'right' as const,
      render: (value: number) => (
        <span>₹{value.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
      ),
    },
    {
      title: 'INSTALLMENTS',
      dataIndex: 'numberOfInstallments',
      key: 'numberOfInstallments',
      width: 100,
      align: 'center' as const,
    },
    {
      title: 'PURPOSE',
      dataIndex: 'purpose',
      key: 'purpose',
      width: 200,
      ellipsis: true,
    },
  ];

  return (
    <div className="h-screen flex flex-col overflow-auto bg-slate-50 p-3">
      <div className="max-w-7xl mx-auto w-full">
        {/* Control Panel */}
        <Card className="mb-3 shadow-sm">
          <Row gutter={[12, 12]} align="middle">
            {/* From Date */}
            <Col xs={24} sm={12} md={5}>
              <div className="space-y-2">
                <label className="block text-sm font-medium text-slate-700">
                  <CalendarOutlined className="mr-2 text-blue-600" />
                  From Date
                </label>
                <DatePicker
                  value={fromDate}
                  onChange={setFromDate}
                  className="w-full"
                  format="DD-MMM-YYYY"
                />
              </div>
            </Col>

            {/* Loan Type */}
            <Col xs={24} sm={12} md={6}>
              <div className="space-y-2">
                <label className="block text-sm font-medium text-slate-700">
                  <DollarOutlined className="mr-2 text-blue-600" />
                  Loan Type (Optional)
                </label>
                <Select
                  value={selectedLoanType}
                  onChange={setSelectedLoanType}
                  className="w-full"
                  placeholder="All Loan Types"
                  allowClear
                  showSearch
                >
                  {loanTypes.map(type => (
                    <Option key={type.code} value={type.code}>
                      {type.name}
                    </Option>
                  ))}
                </Select>
              </div>
            </Col>

            {/* Action Buttons */}
            <Col xs={24} sm={12} md={4}>
              <div className="space-y-2">
                <label className="block text-sm font-medium text-slate-700">
                  Actions
                </label>
                <Space>
                  <Button
                    type="primary"
                    onClick={fetchLoanData}
                    loading={loading}
                  >
                    Generate
                  </Button>
                  <Button
                    onClick={handlePrint}
                    disabled={data.length === 0}
                    icon={<PrinterOutlined />}
                  >
                    Print
                  </Button>
                </Space>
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
              scroll={{ x: 1400 }}
              bordered
              size="small"
              loading={loading}
              summary={() => (
                data.length > 0 && (
                  <Table.Summary fixed>
                    <Table.Summary.Row style={{ backgroundColor: '#f0f0f0', fontWeight: 'bold' }}>
                      <Table.Summary.Cell index={0} colSpan={6} align="right">
                        <strong>TOTAL ({data.length} loans):</strong>
                      </Table.Summary.Cell>
                      <Table.Summary.Cell index={6} align="right">
                        <span className="text-green-600 font-bold">
                          ₹{totalAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                        </span>
                      </Table.Summary.Cell>
                      <Table.Summary.Cell index={7} colSpan={3} />
                    </Table.Summary.Row>
                  </Table.Summary>
                )
              )}
              locale={{
                emptyText: (
                  <div className="py-12 text-center">
                    <div className="space-y-3">
                      <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto">
                        <DollarOutlined className="text-xl text-blue-600" />
                      </div>
                      <div className="space-y-1">
                        <h3 className="text-sm font-semibold text-slate-700">
                          No Loans Found
                        </h3>
                        <p className="text-xs text-slate-500 max-w-md mx-auto">
                          {selectedLoanType
                            ? `No ${selectedLoanType} loans disbursed since ${fromDate?.format('DD-MMM-YYYY')}.`
                            : 'Select a date and click Generate to view disbursed loans.'}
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

export default NewLoanDisbursed;
