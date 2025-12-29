import React, { useState, useEffect } from 'react';
import { Select, Card, Row, Col, Button, Table, message, InputNumber } from 'antd';
import { DollarOutlined, PrinterOutlined, SearchOutlined, UserOutlined } from '@ant-design/icons';
import { apiService } from '../../../../../../services/api';

const { Option } = Select;

interface DividendData {
  memberNo: string;
  memberName: string;
  wing: string;
  office: string;
  designation: string;
  shareAmount: number;
  dividendAmount: number;
}

interface DividendSummary {
  totalMembers: number;
  totalShareAmount: number;
  totalDividendAmount: number;
  dividendRate: number;
  financialYear: string;
}

const DividendReport: React.FC = () => {
  const [selectedWing, setSelectedWing] = useState<string>('');
  const [selectedOffice, setSelectedOffice] = useState<string>('');
  const [sortBy, setSortBy] = useState<string>('MBNO');
  const [dividendRate, setDividendRate] = useState<number>(10);
  const [financialYear, setFinancialYear] = useState<string>('2024-2025');
  const [loading, setLoading] = useState<boolean>(false);
  const [data, setData] = useState<DividendData[]>([]);
  const [summary, setSummary] = useState<DividendSummary | null>(null);
  const [wings, setWings] = useState<string[]>([]);
  const [offices, setOffices] = useState<string[]>([]);

  // Generate financial years dynamically (current year +/- 2 years)
  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 5 }, (_, i) => {
    const start = currentYear - 2 + i;
    return `${start}-${start + 1}`;
  }).reverse();

  useEffect(() => {
    fetchFilters();
  }, []);

  const fetchFilters = async () => {
    try {
      const response = await apiService.getDividendReport();
      if (response.success && response.data?.data) {
        const uniqueWings = [...new Set(response.data.data.map((m: any) => m.wing).filter(Boolean))] as string[];
        const uniqueOffices = [...new Set(response.data.data.map((m: any) => m.office).filter(Boolean))] as string[];
        setWings(uniqueWings.sort());
        setOffices(uniqueOffices.sort());
      }
    } catch (error) {
      console.error('Error fetching filters:', error);
    }
  };

  const handleSearch = async () => {
    if (dividendRate <= 0 || dividendRate > 100) {
      message.warning('Please enter a valid dividend rate between 0.1% and 100%');
      return;
    }

    setLoading(true);
    try {
      const response = await apiService.getDividendReport(
        selectedWing,
        selectedOffice,
        financialYear,
        dividendRate,
        sortBy
      );

      if (response.success && response.data) {
        console.log('Dividend Report Data:', response.data.data);
        console.log('Dividend Report Summary:', response.data.summary);
        setData(response.data.data || []);
        setSummary(response.data.summary || null);
        message.success(`Generated dividend report for ${response.data.data?.length || 0} members`);
      } else {
        setData([]);
        setSummary(null);
        message.error('Failed to load dividend report. Please check your filters and try again.');
      }
    } catch (error) {
      console.error('Error loading dividend report:', error);
      message.error('Failed to load dividend report. Please check your connection and try again.');
      setData([]);
      setSummary(null);
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => {
    if (data.length === 0) {
      message.warning('No data to print');
      return;
    }

    const printContent = `
      <html>
        <head>
          <title>Dividend Report ${financialYear}</title>
          <style>
            body { font-family: 'Inter', sans-serif; padding: 20px; color: #333; }
            .header { text-align: center; margin-bottom: 20px; border-bottom: 2px solid #e2e8f0; padding-bottom: 15px; }
            h2 { margin: 0 0 5px 0; color: #1e293b; font-size: 20px; text-transform: uppercase; }
            .subtitle { font-size: 12px; color: #64748b; margin-bottom: 5px; }
            .summary-box { display: flex; justify-content: space-between; margin-bottom: 20px; border: 1px solid #e2e8f0; padding: 10px; border-radius: 6px; background: #f8fafc; }
            .summary-item { text-align: center; }
            .summary-label { font-size: 10px; color: #64748b; text-transform: uppercase; }
            .summary-value { font-size: 14px; font-weight: bold; color: #0f172a; }
            table { width: 100%; border-collapse: collapse; margin-top: 10px; font-size: 11px; }
            th, td { border: 1px solid #e2e8f0; padding: 6px 8px; text-align: left; }
            th { background-color: #f8fafc; font-weight: 600; text-transform: uppercase; color: #475569; }
            tr:nth-child(even) { background-color: #f8fafc; }
            .text-right { text-align: right; }
            .text-center { text-align: center; }
            .font-bold { font-weight: bold; }
            .footer { margin-top: 30px; text-align: center; font-size: 10px; color: #94a3b8; border-top: 1px solid #e2e8f0; padding-top: 10px; }
            @page { size: A4; margin: 10mm; }
          </style>
        </head>
        <body>
          <div class="header">
            <h2>Dividend Report</h2>
            <div class="subtitle">Financial Year: ${financialYear} | Dividend Rate: ${dividendRate}%</div>
            ${selectedWing ? `<div class="subtitle">Wing: ${selectedWing}</div>` : ''}
          </div>

          <div class="summary-box">
             <div class="summary-item">
                <div class="summary-label">Total Members</div>
                <div class="summary-value">${summary?.totalMembers || 0}</div>
             </div>
             <div class="summary-item">
                <div class="summary-label">Total Share Amount</div>
                <div class="summary-value">₹${(summary?.totalShareAmount || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</div>
             </div>
             <div class="summary-item">
                <div class="summary-label">Total Dividend</div>
                <div class="summary-value">₹${(summary?.totalDividendAmount || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</div>
             </div>
          </div>

          <table>
            <thead>
              <tr>
                <th width="5%">S.No</th>
                <th width="10%">M.No</th>
                <th width="25%">Member Name</th>
                <th width="15%">Designation</th>
                <th width="10%">Wing</th>
                <th width="10%">Office</th>
                <th width="12%" class="text-right">Share Amt</th>
                <th width="13%" class="text-right">Dividend</th>
              </tr>
            </thead>
            <tbody>
              ${data.map((item, index) => `
                <tr>
                  <td class="text-center">${index + 1}</td>
                  <td>${item.memberNo || ''}</td>
                  <td>${(item.memberName || '').replace(/\s+/g, ' ').trim()}</td>
                  <td>${item.designation || '-'}</td>
                  <td>${item.wing || '-'}</td>
                  <td>${item.office || '-'}</td>
                  <td class="text-right">₹${(item.shareAmount || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                  <td class="text-right font-bold">₹${(item.dividendAmount || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                </tr>
              `).join('')}
              <tr style="background-color: #f1f5f9; font-weight: bold;">
                <td colspan="6" class="text-right">TOTAL</td>
                <td class="text-right">₹${(summary?.totalShareAmount || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                <td class="text-right">₹${(summary?.totalDividendAmount || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
              </tr>
            </tbody>
          </table>

          <div class="footer">
            Printed on ${new Date().toLocaleString('en-IN')} | Generated by Loan Management System
          </div>
        </body>
      </html>
    `;

    try {
      // Use a robust method to create the print iframe
      const iframe = document.createElement('iframe');
      // Position off-screen rather than 0 size to ensure rendering in all browsers
      iframe.style.position = 'absolute';
      iframe.style.top = '-1000px';
      iframe.style.left = '-1000px';
      iframe.style.width = '1000px'; // Give it some width to render
      iframe.style.height = '1000px';
      iframe.style.border = 'none';
      iframe.style.visibility = 'hidden';

      document.body.appendChild(iframe);

      const iframeDoc = iframe.contentWindow?.document;
      if (iframeDoc) {
        iframeDoc.open();
        iframeDoc.write(printContent);
        iframeDoc.close();

        // Wait slightly longer for styles and content to settle
        setTimeout(() => {
          if (iframe.contentWindow) {
            iframe.contentWindow.focus();
            iframe.contentWindow.print();
          }

          // Remove iframe after print dialog closes (or a reasonable timeout)
          setTimeout(() => {
            if (document.body.contains(iframe)) {
              document.body.removeChild(iframe);
            }
          }, 2000);
        }, 800);
      }
    } catch (error) {
      console.error('Print error:', error);
      message.error('Failed to print report. Please try again.');
    }
  };

  const columns = [
    {
      title: 'S.No',
      key: 'sno',
      width: 60,
      render: (_: any, __: any, index: number) => index + 1,
    },
    {
      title: 'Member No',
      dataIndex: 'memberNo',
      key: 'memberNo',
      width: 100,
    },
    {
      title: 'Member Name',
      dataIndex: 'memberName',
      key: 'memberName',
      width: 250,
      render: (val: string) => {
        if (!val || val.trim() === '') return 'Name Not Available';
        return val.replace(/\s+/g, ' ').trim();
      },
    },
    {
      title: 'Designation',
      dataIndex: 'designation',
      key: 'designation',
      width: 180,
      render: (val: string) => val || 'Not Specified',
    },
    {
      title: 'Wing',
      dataIndex: 'wing',
      key: 'wing',
      width: 80,
      render: (val: string) => <span className="px-2 py-0.5 bg-slate-100 rounded text-slate-600 text-xs">{val || 'N/A'}</span>,
    },
    {
      title: 'Office',
      dataIndex: 'office',
      key: 'office',
      width: 80,
      render: (val: string) => val || 'N/A',
    },
    {
      title: 'Share Amount',
      dataIndex: 'shareAmount',
      key: 'shareAmount',
      width: 130,
      align: 'right' as const,
      render: (val: number) => {
        if (!val) return <span className="text-slate-400">-</span>;
        return `₹${val.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;
      },
    },
    {
      title: 'Dividend',
      dataIndex: 'dividendAmount',
      key: 'dividendAmount',
      width: 130,
      align: 'right' as const,
      render: (val: number) => {
        if (!val) return <span className="text-slate-400">-</span>;
        return (
          <span className="font-bold text-emerald-600">
            ₹{val.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
          </span>
        );
      },
    },
  ];

  return (
    <div className="h-screen flex flex-col overflow-auto bg-slate-50 p-4">
      <div className="max-w-7xl mx-auto w-full">
        {/* Control Panel */}
        <Card className="mb-4 shadow-sm border-0 rounded-lg">
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b pb-4">
              <div>
                <h1 className="text-xl font-bold text-slate-800">Dividend Report</h1>
                <p className="text-sm text-slate-500">Generate dividend distribution report based on share capital</p>
              </div>
              <div className="bg-blue-50 px-4 py-2 rounded-lg border border-blue-100">
                <div className="text-xs text-blue-600 font-semibold uppercase">Financial Year</div>
                <div className="text-lg font-bold text-blue-800">{financialYear}</div>
              </div>
            </div>

            <Row gutter={16}>
              <Col xs={24} sm={12} md={5}>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-600">Wing Name</label>
                  <Select
                    value={selectedWing}
                    onChange={setSelectedWing}
                    placeholder="Filter by Wing"
                    className="w-full"
                    allowClear
                  >
                    {wings.map(wing => (
                      <Option key={wing} value={wing}>{wing}</Option>
                    ))}
                  </Select>
                </div>
              </Col>

              <Col xs={24} sm={12} md={5}>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-600">Office Name</label>
                  <Select
                    value={selectedOffice}
                    onChange={setSelectedOffice}
                    placeholder="Filter by Office"
                    className="w-full"
                    allowClear
                  >
                    {offices.map(office => (
                      <Option key={office} value={office}>{office}</Option>
                    ))}
                  </Select>
                </div>
              </Col>

              <Col xs={24} sm={12} md={4}>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-600">Dividend Rate (%)</label>
                  <InputNumber
                    value={dividendRate}
                    onChange={(val) => setDividendRate(val || 10)}
                    min={0}
                    max={100}
                    precision={2}
                    className="w-full"
                    suffix="%"
                  />
                </div>
              </Col>

              <Col xs={24} sm={12} md={5}>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-600">Financial Year</label>
                  <Select
                    value={financialYear}
                    onChange={setFinancialYear}
                    className="w-full"
                  >
                    {years.map(year => (
                      <Option key={year} value={year}>{year}</Option>
                    ))}
                  </Select>
                </div>
              </Col>

              <Col xs={24} sm={12} md={5}>
                <div className="flex items-end h-full gap-2">
                  <Button
                    icon={<SearchOutlined />}
                    onClick={handleSearch}
                    loading={loading}
                    type="primary"
                    className="flex-1 bg-slate-800 hover:bg-slate-700"
                  >
                    Generate
                  </Button>
                  <Button
                    onClick={() => {
                      setSelectedWing('');
                      setSelectedOffice('');
                      setDividendRate(10);
                      setSortBy('MBNO');
                    }}
                    icon={<DollarOutlined />}
                  >
                    Reset
                  </Button>
                </div>
              </Col>
            </Row>
          </div>
        </Card>

        {/* Results Section */}
        {data.length > 0 ? (
          <div className="space-y-4">
            {/* Stats Cards */}
            <Row gutter={16}>
              <Col xs={24} sm={8}>
                <Card className="shadow-sm border-0 rounded-lg bg-gradient-to-br from-blue-50 to-indigo-50 border-blue-100">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-blue-200 rounded-full text-blue-700">
                      <UserOutlined style={{ fontSize: '20px' }} />
                    </div>
                    <div>
                      <div className="text-sm text-blue-600 font-medium">Total Members</div>
                      <div className="text-2xl font-bold text-slate-800">{summary?.totalMembers}</div>
                    </div>
                  </div>
                </Card>
              </Col>
              <Col xs={24} sm={8}>
                <Card className="shadow-sm border-0 rounded-lg bg-gradient-to-br from-emerald-50 to-teal-50 border-emerald-100">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-emerald-200 rounded-full text-emerald-700">
                      <DollarOutlined style={{ fontSize: '20px' }} />
                    </div>
                    <div>
                      <div className="text-sm text-emerald-600 font-medium">Total Share Capital</div>
                      <div className="text-2xl font-bold text-slate-800">
                        ₹{(summary?.totalShareAmount || 0).toLocaleString('en-IN', { notation: 'compact', maximumFractionDigits: 2 })}
                      </div>
                    </div>
                  </div>
                </Card>
              </Col>
              <Col xs={24} sm={8}>
                <Card className="shadow-sm border-0 rounded-lg bg-gradient-to-br from-orange-50 to-amber-50 border-orange-100">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-orange-200 rounded-full text-orange-700">
                      <DollarOutlined style={{ fontSize: '20px' }} />
                    </div>
                    <div>
                      <div className="text-sm text-orange-600 font-medium">Total Dividend Pay</div>
                      <div className="text-2xl font-bold text-slate-800">
                        ₹{(summary?.totalDividendAmount || 0).toLocaleString('en-IN', { notation: 'compact', maximumFractionDigits: 2 })}
                      </div>
                    </div>
                  </div>
                </Card>
              </Col>
            </Row>

            <Card className="shadow-md border-0 rounded-lg">
              <div className="flex justify-between items-center mb-4 px-2">
                <div className="text-sm text-slate-500">
                  Showing <span className="font-bold text-slate-800">{data.length}</span> eligible members for dividend
                </div>
                <Button icon={<PrinterOutlined />} onClick={handlePrint}>Print Report</Button>
              </div>

              <Table
                dataSource={data}
                columns={columns}
                rowKey="memberNo"
                pagination={{ pageSize: 20, showSizeChanger: true, showTotal: (total) => `Total ${total} members` }}
                size="middle"
                bordered
                rowClassName={(_, index) => index % 2 === 0 ? 'bg-white' : 'bg-slate-50'}
                loading={loading}
                summary={() => (
                  <Table.Summary.Row className="bg-slate-100 font-bold text-slate-800">
                    <Table.Summary.Cell index={0} colSpan={6} className="text-right uppercase">Total</Table.Summary.Cell>
                    <Table.Summary.Cell index={6} align="right">
                      ₹{(summary?.totalShareAmount || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </Table.Summary.Cell>
                    <Table.Summary.Cell index={7} align="right" className="text-emerald-700 text-base">
                      ₹{(summary?.totalDividendAmount || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </Table.Summary.Cell>
                  </Table.Summary.Row>
                )}
              />
            </Card>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center p-12 bg-white rounded-lg border border-dashed border-slate-300 shadow-sm mt-4">
            <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-4 text-slate-300">
              <SearchOutlined style={{ fontSize: '24px' }} />
            </div>
            <h3 className="text-lg font-semibold text-slate-700">No Dividend Report Generated</h3>
            <p className="text-slate-500 text-center max-w-md mt-1">
              Select filters above and click "Generate" to calculate and view the dividend report.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default DividendReport;
