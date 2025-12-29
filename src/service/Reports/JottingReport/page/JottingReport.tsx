import React, { useState, useEffect } from 'react';
import { Select, Radio, Card, Typography, Row, Col, DatePicker, Space, Button, Table, message } from 'antd';
import { FileTextOutlined, PrinterOutlined, DesktopOutlined, SearchOutlined } from '@ant-design/icons';
import dayjs, { Dayjs } from 'dayjs';
import { apiService } from '../../../../services/api';
import type { ColumnsType } from 'antd/es/table';

const { Option } = Select;
const { Title } = Typography;

interface JottingItem {
  key: string;
  memberNo: string;
  memberName: string;
  wing: string;
  office: string;
  balance: number;
}

interface DropdownItem {
  code: string;
  name: string;
}

const JottingReport: React.FC = () => {
  const [selectedHead, setSelectedHead] = useState<string>('');
  const [selectedWing, setSelectedWing] = useState<string>('');
  const [selectedOffice, setSelectedOffice] = useState<string>('');
  const [asOnDate, setAsOnDate] = useState<Dayjs | null>(dayjs('2024-02-07'));
  const [sortBy, setSortBy] = useState<string>('MBNO');
  const [outputType, setOutputType] = useState<string>('screen');
  const [loading, setLoading] = useState(false);
  const [reportData, setReportData] = useState<JottingItem[]>([]);

  const [headList, setHeadList] = useState<DropdownItem[]>([]);
  const [wingList, setWingList] = useState<string[]>([]); // Assuming wings are strings for now or fetch if needed
  const [officeList, setOfficeList] = useState<string[]>([]);

  // Fetch initial data
  useEffect(() => {
    fetchInitialData();
  }, []);

  const fetchInitialData = async () => {
    try {
      const headsResponse = await apiService.get('/jotting-report/head-masters');
      console.log('[DEBUG] headsResponse:', headsResponse);
      
      let heads: any[] = [];
      // Handle ApiService response format: { success: true, data: [...] }
      if (headsResponse?.success && headsResponse?.data && Array.isArray(headsResponse.data)) {
        heads = headsResponse.data;
      } else if (headsResponse?.data && Array.isArray(headsResponse.data)) {
        heads = headsResponse.data;
      } else if (Array.isArray(headsResponse)) {
        heads = headsResponse;
      }

      console.log('[DEBUG] Processed heads:', heads.length, 'records');

      // Map backend { code, headName } to frontend { code, name }
      const mappedHeads: DropdownItem[] = heads.map((h: any) => ({
        code: h.code,
        name: h.headName || h.name || h.code
      }));

      setHeadList(mappedHeads);

      // Fetch Wings
      const wingsResponse = await apiService.get('/jotting-report/wings');
      let wings: string[] = [];
      if (wingsResponse?.success && wingsResponse?.data && Array.isArray(wingsResponse.data)) {
        wings = wingsResponse.data;
      } else if (wingsResponse?.data && Array.isArray(wingsResponse.data)) {
        wings = wingsResponse.data;
      } else if (Array.isArray(wingsResponse)) {
        wings = wingsResponse;
      }
      setWingList(wings);

      // Fetch Offices
      const officesResponse = await apiService.get('/jotting-report/offices');
      let offices: string[] = [];
      if (officesResponse?.success && officesResponse?.data && Array.isArray(officesResponse.data)) {
        offices = officesResponse.data;
      } else if (officesResponse?.data && Array.isArray(officesResponse.data)) {
        offices = officesResponse.data;
      } else if (Array.isArray(officesResponse)) {
        offices = officesResponse;
      }
      setOfficeList(offices);

    } catch (error) {
      console.error('Failed to fetch initial data', error);
      message.error('Failed to load dropdown data');
    }
  };

  const handleGenerateReport = async () => {
    if (!selectedHead || !asOnDate) {
      message.warning('Please select Head Code and As On Date');
      return;
    }

    setLoading(true);
    try {
      const response = await apiService.get('/jotting-report', {
        params: {
          headCode: selectedHead,
          asOnDate: asOnDate.format('YYYY-MM-DD'),
          wingName: selectedWing,
          officeName: selectedOffice,
          sortBy: sortBy
        }
      });

      console.log('[DEBUG] JottingReport response:', response);

      let reportData: any[] = [];
      // Handle ApiService response format: { success: true, data: [...] }
      if (response?.success && response?.data && Array.isArray(response.data)) {
        reportData = response.data;
      } else if (response?.data && Array.isArray(response.data)) {
        reportData = response.data;
      } else if (Array.isArray(response)) {
        reportData = response;
      }

      if (reportData.length > 0) {
        // Add keys for table
        const dataWithKeys = reportData.map((item: any, index: number) => ({
          ...item,
          key: index.toString()
        }));
        setReportData(dataWithKeys);
        message.success(`Report generated with ${reportData.length} records`);
      } else {
        setReportData([]);
        message.info('No records found for the selected criteria');
      }
    } catch (error) {
      console.error('Report generation failed', error);
      message.error('Failed to generate report');
      setReportData([]);
    } finally {
      setLoading(false);
    }
  };

  const columns: ColumnsType<JottingItem> = [
    { title: 'Member No', dataIndex: 'memberNo', key: 'memberNo', width: 100 },
    { title: 'Member Name', dataIndex: 'memberName', key: 'memberName' },
    { title: 'Wing', dataIndex: 'wing', key: 'wing', width: 100 },
    { title: 'Office', dataIndex: 'office', key: 'office', width: 120 },
    {
      title: 'Balance',
      dataIndex: 'balance',
      key: 'balance',
      width: 120,
      align: 'right',
      render: (val: number) => val ? val.toLocaleString('en-IN', { minimumFractionDigits: 2 }) : '0.00'
    },
  ];

  const handlePrint = () => {
    if (reportData.length === 0) {
      message.warning('No data to print');
      return;
    }

    // Calculate totals
    const totalMembers = reportData.length;
    const totalBalance = reportData.reduce((sum, item) => sum + item.balance, 0);
    
    // Generate table rows
    const tableRows = reportData.map(item => `
      <tr>
        <td>${item.memberNo}</td>
        <td>${item.memberName}</td>
        <td>${item.wing}</td>
        <td>${item.office}</td>
        <td style="text-align: right;">${item.balance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
      </tr>
    `).join('');

    const printContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Jotting Report</title>
          <style>
            body { 
              font-family: Arial, sans-serif; 
              margin: 0; 
              padding: 20px; 
              background: white; 
              font-size: 12px;
            }
            .header { 
              text-align: center; 
              margin-bottom: 20px; 
              border-bottom: 2px solid #333; 
              padding-bottom: 10px; 
            }
            .title { 
              font-size: 18px; 
              font-weight: bold; 
              margin-bottom: 10px; 
            }
            .info-section { 
              display: flex; 
              justify-content: space-between; 
              margin-bottom: 20px; 
              font-size: 11px; 
            }
            .info-left, .info-right { 
              line-height: 1.4; 
            }
            table { 
              width: 100%; 
              border-collapse: collapse; 
              margin-bottom: 20px; 
              font-size: 10px;
            }
            th, td { 
              border: 1px solid #666; 
              padding: 4px 6px; 
              text-align: left; 
            }
            th { 
              background-color: #f0f0f0; 
              font-weight: bold; 
              text-transform: uppercase; 
              font-size: 9px;
            }
            .summary { 
              margin-top: 15px; 
              padding: 10px; 
              border: 1px solid #333; 
              background-color: #f8f8f8; 
              font-weight: bold; 
              display: flex; 
              justify-content: space-between; 
            }
            .footer { 
              margin-top: 20px; 
              text-align: center; 
              font-size: 10px; 
              color: #666; 
              border-top: 1px solid #ccc; 
              padding-top: 10px; 
            }
            @media print { 
              body { margin: 0; padding: 15px; }
            }
          </style>
        </head>
        <body>
          <div class="header">
            <div class="title">JOTTING REPORT (BALANCE SNAPSHOT)</div>
          </div>
          
          <div class="info-section">
            <div class="info-left">
              <strong>Head Code:</strong> ${selectedHead}<br/>
              <strong>As On Date:</strong> ${asOnDate?.format('DD/MM/YYYY')}<br/>
              ${selectedWing ? `<strong>Wing:</strong> ${selectedWing}<br/>` : ''}
              ${selectedOffice ? `<strong>Office:</strong> ${selectedOffice}<br/>` : ''}
            </div>
            <div class="info-right">
              <strong>Report Generated:</strong> ${dayjs().format('DD-MMM-YYYY HH:mm:ss')}<br/>
              <strong>Sort By:</strong> ${sortBy}
            </div>
          </div>

          <table>
            <thead>
              <tr>
                <th style="width: 12%;">Member No</th>
                <th style="width: 40%;">Member Name</th>
                <th style="width: 15%;">Wing</th>
                <th style="width: 15%;">Office</th>
                <th style="width: 18%;">Balance</th>
              </tr>
            </thead>
            <tbody>
              ${tableRows}
            </tbody>
          </table>

          <div class="summary">
            <span>Total Members: ${totalMembers}</span>
            <span>Total Balance: ₹${totalBalance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
          </div>

          <div class="footer">
            Printed from Banking System - Jotting Report
          </div>
        </body>
      </html>
    `;

    // Create a hidden iframe for printing (Electron-friendly approach)
    const iframe = document.createElement('iframe');
    iframe.style.position = 'absolute';
    iframe.style.top = '-1000px';
    iframe.style.left = '-1000px';
    iframe.style.width = '1px';
    iframe.style.height = '1px';
    iframe.style.border = 'none';
    
    document.body.appendChild(iframe);
    
    const doc = iframe.contentDocument || iframe.contentWindow?.document;
    if (doc) {
      doc.open();
      doc.write(printContent);
      doc.close();
      
      // Wait for content to load, then print
      setTimeout(() => {
        try {
          iframe.contentWindow?.focus();
          iframe.contentWindow?.print();
          
          // Clean up after printing
          setTimeout(() => {
            document.body.removeChild(iframe);
          }, 1000);
        } catch (error) {
          console.error('Print error:', error);
          message.error('Failed to print report');
          document.body.removeChild(iframe);
        }
      }, 500);
    } else {
      message.error('Failed to create print document');
      document.body.removeChild(iframe);
    }
  };

  const sortOptions = ['MBNO', 'Name']; // Matches DTO

  return (
    <>
      <div className="h-screen flex flex-col overflow-auto bg-slate-50 p-3">
        <div className="max-w-6xl mx-auto w-full">
          <div className="flex justify-between items-center mb-4">
            <Title level={4} style={{ margin: 0 }}>Jotting Report (Balance Snapshot)</Title>
            <Button
              icon={<PrinterOutlined />}
              onClick={handlePrint}
              disabled={reportData.length === 0}
              className="bg-emerald-50 text-emerald-600 border-emerald-200 hover:bg-emerald-100"
            >
              Print
            </Button>
          </div>

        {/* Control Panel */}
        <Card className="mb-3 shadow-sm">
          <div className="space-y-3">
            {/* Top Row - Select Head and Sort By */}
            <Row gutter={[12, 12]} align="middle">
              {/* Select Head */}
              <Col xs={24} sm={12} md={8}>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-slate-700">
                    Select Head <span className="text-red-500">*</span>
                  </label>
                  <Select
                    value={selectedHead}
                    onChange={setSelectedHead}
                    placeholder="Select Head"
                    className="w-full"
                    allowClear
                    showSearch
                    optionFilterProp="children"
                  >
                    {headList.map(head => (
                      <Option key={head.code} value={head.code}>
                        {head.name} ({head.code})
                      </Option>
                    ))}
                  </Select>
                </div>
              </Col>

              {/* Sort By */}
              <Col xs={24} sm={12} md={8}>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-slate-700">
                    Sort By
                  </label>
                  <Select
                    value={sortBy}
                    onChange={setSortBy}
                    className="w-full"
                  >
                    {sortOptions.map(option => (
                      <Option key={option} value={option}>
                        {option}
                      </Option>
                    ))}
                  </Select>
                </div>
              </Col>

              {/* As On Date */}
              <Col xs={24} sm={12} md={8}>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-slate-700">
                    As On Date <span className="text-red-500">*</span>
                  </label>
                  <DatePicker
                    value={asOnDate}
                    onChange={setAsOnDate}
                    className="w-full"
                    format="DD-MMM-YYYY"
                    placeholder="Select date"
                  />
                </div>
              </Col>
            </Row>

            {/* Second Row - Wing Name and Office Name */}
            <Row gutter={[12, 12]} align="middle">
              {/* Wing Name */}
              <Col xs={24} sm={12} md={8}>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-slate-700">
                    Wing Name
                  </label>
                  <Select
                    value={selectedWing}
                    onChange={setSelectedWing}
                    placeholder="Select Wing Name"
                    className="w-full"
                    allowClear
                  >
                    {wingList.map(wing => (
                      <Option key={wing} value={wing}>
                        {wing}
                      </Option>
                    ))}
                  </Select>
                </div>
              </Col>

              {/* Office Name */}
              <Col xs={24} sm={12} md={8}>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-slate-700">
                    Office Name
                  </label>
                  <Select
                    value={selectedOffice}
                    onChange={setSelectedOffice}
                    placeholder="Select Office Name"
                    className="w-full"
                    allowClear
                  >
                    {officeList.map(office => (
                      <Option key={office} value={office}>
                        {office}
                      </Option>
                    ))}
                  </Select>
                </div>
              </Col>

              {/* Generate Button */}
              <Col xs={24} sm={12} md={8}>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-slate-700 invisible">
                    Action
                  </label>
                  <Button
                    type="primary"
                    icon={<SearchOutlined />}
                    onClick={handleGenerateReport}
                    loading={loading}
                    block
                  >
                    Generate Report
                  </Button>
                </div>
              </Col>
            </Row>

            {/* Third Row - Output Type (Optional, kept if needed) */}
            <Row gutter={[12, 12]} align="middle">
              <Col xs={24} sm={12} md={8}>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-slate-700">
                    Output Type
                  </label>
                  <Radio.Group
                    value={outputType}
                    onChange={(e) => setOutputType(e.target.value)}
                  >
                    <Space>
                      <Radio value="screen">
                        <Space size="small">
                          <DesktopOutlined className="text-green-600" />
                          <span className="text-slate-700">Screen</span>
                        </Space>
                      </Radio>
                      <Radio value="printer">
                        <Space size="small">
                          <PrinterOutlined className="text-purple-600" />
                          <span className="text-slate-700">Printer</span>
                        </Space>
                      </Radio>
                    </Space>
                  </Radio.Group>
                </div>
              </Col>
            </Row>
          </div>
        </Card>

        {/* Main Content Area */}
        <div>
          <Card className="shadow" styles={{ body: { padding: '16px', minHeight: '400px' } }}>
          {reportData.length > 0 ? (
            <>
            <Table
              columns={columns}
              dataSource={reportData}
              size="small"
              bordered
              pagination={{
                pageSize: 20,
                showSizeChanger: true,
                showQuickJumper: true,
                showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} items`
              }}
            />
            
            {/* Screen Summary */}
            <div style={{ marginTop: '16px', padding: '12px', backgroundColor: '#f8f9fa', borderRadius: '6px', border: '1px solid #e9ecef' }}>
              <div className="flex justify-between font-bold text-sm">
                <span>Total Members: {reportData.length}</span>
                <span>Total Balance: ₹{reportData.reduce((sum, item) => sum + item.balance, 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
              </div>
            </div>
            </>
          ) : (
            <div className="border-2 border-dashed border-slate-200 rounded p-4 h-full flex items-center justify-center min-h-[300px]">
              <div className="text-center space-y-3">
                <div className="w-12 h-12 bg-cyan-100 rounded-full flex items-center justify-center mx-auto">
                  <FileTextOutlined className="text-xl text-cyan-600" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-sm font-semibold text-slate-700">
                    Jotting Report Content
                  </h3>
                  <p className="text-xs text-slate-500 max-w-md mx-auto">
                    Select head, date, and other filters above to generate the jotting report.
                  </p>
                </div>
              </div>
            </div>
          )}
          </Card>
        </div>
      </div>
    </div>
    </>
  );
};

export default JottingReport;
