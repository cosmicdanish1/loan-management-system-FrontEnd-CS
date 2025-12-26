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
      const headsResponse = await apiService.getHeadMasters(); // Assuming this exists or similar
      // If getHeadMasters returns raw list, adapt. 
      // Based on Step 308 view_file, getHeadMasters exists.
      console.log('[DEBUG] headsResponse:', headsResponse);
      let heads: any[] = [];

      // Handle various response structures (direct array, data wrapper, double data wrapper)
      if (headsResponse && Array.isArray(headsResponse)) {
        heads = headsResponse;
      } else if (headsResponse?.data) {
        if (Array.isArray(headsResponse.data)) {
          heads = headsResponse.data;
        } else if (headsResponse.data.data && Array.isArray(headsResponse.data.data)) {
          heads = headsResponse.data.data;
        }
      }

      if (!Array.isArray(heads)) {
        console.warn('[DEBUG] Invalid head data structure - could not find array', headsResponse);
        heads = [];
      }

      // Map backend { code, headName } to frontend { code, name }
      const mappedHeads: DropdownItem[] = heads.map((h: any) => ({
        code: h.code,
        name: h.headName || h.name || h.code
      }));

      setHeadList(mappedHeads);

      // Fetch Wings
      const wingsResponse = await apiService.getWingList();
      let wings: string[] = [];
      if (Array.isArray(wingsResponse)) {
        wings = wingsResponse;
      } else if (wingsResponse?.data && Array.isArray(wingsResponse.data)) {
        wings = wingsResponse.data;
      }
      setWingList(wings);

      // Fetch Offices
      const officesResponse = await apiService.getOfficeList();
      let offices: string[] = [];
      if (Array.isArray(officesResponse)) {
        offices = officesResponse;
      } else if (officesResponse?.data && Array.isArray(officesResponse.data)) {
        offices = officesResponse.data;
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
      const response = await apiService.getJottingReport({
        headCode: selectedHead,
        asOnDate: asOnDate.format('YYYY-MM-DD'),
        wingName: selectedWing,
        officeName: selectedOffice,
        sortBy: sortBy
      });

      if (response && Array.isArray(response)) {
        // Add keys for table
        const dataWithKeys = response.map((item: any, index: number) => ({
          ...item,
          key: index.toString()
        }));
        setReportData(dataWithKeys);
        message.success(`Report generated with ${response.length} records`);
      }
    } catch (error) {
      console.error('Report generation failed', error);
      message.error('Failed to generate report');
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

  const sortOptions = ['MBNO', 'Name']; // Matches DTO

  return (
    <div className="h-screen flex flex-col overflow-auto bg-slate-50 p-3">
      <div className="max-w-6xl mx-auto w-full">
        <div className="flex justify-between items-center mb-4">
          <Title level={4} style={{ margin: 0 }}>Jotting Report (Balance Snapshot)</Title>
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
        <Card className="shadow" styles={{ body: { padding: '16px', minHeight: '400px' } }}>
          {reportData.length > 0 ? (
            <Table
              columns={columns}
              dataSource={reportData}
              size="small"
              bordered
              pagination={{ pageSize: 20 }}
              footer={(data) => {
                const total = data.reduce((sum, item) => sum + item.balance, 0);
                return (
                  <div className="flex justify-between font-bold">
                    <span>Total Members: {data.length}</span>
                    <span>Total Balance: {total.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                  </div>
                );
              }}
            />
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
  );
};

export default JottingReport;
