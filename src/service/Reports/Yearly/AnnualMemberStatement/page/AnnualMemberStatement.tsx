import React, { useState, useEffect } from 'react';
import { Card, Typography, Row, Col, Select, DatePicker, Radio, Space, Button, message, Table } from 'antd';
import { FileTextOutlined, PrinterOutlined, DesktopOutlined, SearchOutlined } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import dayjs from 'dayjs';
import { apiService } from '../../../../../services/api';

const { Text } = Typography;
const { Option } = Select;

interface WingData {
  wingno: string;
  wname: string;
}

interface DivisionData {
  divNo: number;
  divName: string;
  officeNo: number;
  wingNo: string;
}

interface AnnualStatementData {
  accountNo: string;
  memberNo: string;
  memberName: string;
  opThriftAmount: string;
  curThriftAmount: string;
  opShareAmount: string;
  curShareAmount: string;
  regularLoanBalance: string;
  termLoanBalance: string;
}

const AnnualMemberStatement: React.FC = () => {
  const [wings, setWings] = useState<WingData[]>([]);
  const [divisions, setDivisions] = useState<DivisionData[]>([]);
  const [selectedWing, setSelectedWing] = useState<string>('');
  const [selectedDivision, setSelectedDivision] = useState<string>('');
  const [asOnDate, setAsOnDate] = useState<dayjs.Dayjs>(dayjs());
  const [outputType, setOutputType] = useState<string>('screen');
  const [loading, setLoading] = useState<boolean>(false);
  const [statementData, setStatementData] = useState<AnnualStatementData[]>([]);

  // Load wings on component mount
  useEffect(() => {
    loadWings();
  }, []);

  // Load divisions when wing changes
  useEffect(() => {
    if (selectedWing) {
      loadDivisions(selectedWing);
    } else {
      setDivisions([]);
      setSelectedDivision('');
    }
  }, [selectedWing]);

  const loadWings = async () => {
    try {
      const response = await apiService.getWingList();
      if (response.success && Array.isArray(response.data)) {
        setWings(response.data);
      } else if (Array.isArray(response)) {
        setWings(response);
      }
    } catch (error) {
      console.error('Error loading wings:', error);
      message.error('Failed to load wings');
    }
  };

  const loadDivisions = async (wingNo: string) => {
    try {
      const response = await apiService.getDivisionList(wingNo);
      if (response.success && Array.isArray(response.data)) {
        setDivisions(response.data);
      } else if (Array.isArray(response)) {
        setDivisions(response);
      }
    } catch (error) {
      console.error('Error loading divisions:', error);
      message.error('Failed to load divisions');
    }
  };

  const handleGenerate = async () => {
    if (!selectedWing || !selectedDivision) {
      message.error('Please select Wing/RO and Branch');
      return;
    }

    setLoading(true);
    try {
      const formattedDate = asOnDate.format('YYYY-MM-DD');
      const response = await apiService.getAnnualMemberStatement(
        selectedWing,
        selectedDivision,
        formattedDate
      );

      if (response.success && Array.isArray(response.data)) {
        setStatementData(response.data);
        message.success(`Generated ${response.data.length} statements`);
      } else if (Array.isArray(response)) {
        setStatementData(response);
        message.success(`Generated ${response.length} statements`);
      } else {
        setStatementData([]);
        message.info('No data found for selected criteria');
      }
    } catch (error) {
      console.error('Error generating statement:', error);
      message.error('Failed to generate annual member statement');
      setStatementData([]);
    } finally {
      setLoading(false);
    }
  };

  const columns: ColumnsType<AnnualStatementData> = [
    {
      title: 'Account No',
      dataIndex: 'accountNo',
      key: 'accountNo',
      width: 120
    },
    {
      title: 'Member No',
      dataIndex: 'memberNo',
      key: 'memberNo',
      width: 120
    },
    {
      title: 'Member Name',
      dataIndex: 'memberName',
      key: 'memberName',
      width: 200
    },
    {
      title: 'Opening Thrift',
      dataIndex: 'opThriftAmount',
      key: 'opThriftAmount',
      width: 120,
      align: 'right'
    },
    {
      title: 'Current Thrift',
      dataIndex: 'curThriftAmount',
      key: 'curThriftAmount',
      width: 120,
      align: 'right'
    },
    {
      title: 'Opening Share',
      dataIndex: 'opShareAmount',
      key: 'opShareAmount',
      width: 120,
      align: 'right'
    },
    {
      title: 'Current Share',
      dataIndex: 'curShareAmount',
      key: 'curShareAmount',
      width: 120,
      align: 'right'
    },
    {
      title: 'Regular Loan',
      dataIndex: 'regularLoanBalance',
      key: 'regularLoanBalance',
      width: 120,
      align: 'right'
    },
    {
      title: 'Term Loan',
      dataIndex: 'termLoanBalance',
      key: 'termLoanBalance',
      width: 120,
      align: 'right'
    }
  ];

  return (
    <div className="h-screen flex flex-col overflow-auto bg-slate-50 p-3">
      <div className="max-w-7xl mx-auto w-full">
        {/* Control Panel */}
        <Card className="mb-3 shadow-sm">
          <div className="space-y-3">
            {/* First Row - Division, Branch, Date */}
            <Row gutter={[12, 12]} align="middle">
              <Col xs={24} sm={12} lg={5}>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-slate-700">
                    Wing/RO <span className="text-red-500">*</span>
                  </label>
                  <Select
                    value={selectedWing}
                    onChange={setSelectedWing}
                    className="w-full"
                    placeholder="Select Wing/RO"
                    loading={wings.length === 0}
                  >
                    {wings.map(wing => (
                      <Option key={wing.wingno} value={wing.wingno}>
                        {wing.wname}
                      </Option>
                    ))}
                  </Select>
                </div>
              </Col>

              <Col xs={24} sm={12} lg={5}>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-slate-700">
                    Branch <span className="text-red-500">*</span>
                  </label>
                  <Select
                    value={selectedDivision}
                    onChange={setSelectedDivision}
                    className="w-full"
                    placeholder="Select Branch"
                    disabled={!selectedWing}
                    loading={selectedWing && divisions.length === 0}
                  >
                    {divisions.map(div => (
                      <Option key={div.officeNo} value={div.officeNo.toString()}>
                        {div.divName}
                      </Option>
                    ))}
                  </Select>
                </div>
              </Col>

              <Col xs={24} sm={12} lg={5}>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-slate-700">
                    As On Date
                  </label>
                  <DatePicker
                    value={asOnDate}
                    onChange={(date) => date && setAsOnDate(date)}
                    className="w-full"
                    format="DD-MMM-YYYY"
                  />
                </div>
              </Col>

              {/* Output Type */}
              <Col xs={24} sm={12} lg={5}>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-slate-700">
                    Output Type
                  </label>
                  <Radio.Group
                    value={outputType}
                    onChange={(e) => setOutputType(e.target.value)}
                    className="flex flex-col space-y-1"
                  >
                    <Radio value="screen">
                      <Space size="small">
                        <DesktopOutlined className="text-blue-600" />
                        <span className="text-slate-700">Screen</span>
                      </Space>
                    </Radio>
                    <Radio value="printer">
                      <Space size="small">
                        <PrinterOutlined className="text-green-600" />
                        <span className="text-slate-700">Printer</span>
                      </Space>
                    </Radio>
                  </Radio.Group>
                </div>
              </Col>

              <Col xs={24} sm={12} lg={4}>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-slate-700">
                    &nbsp;
                  </label>
                  <Button
                    type="primary"
                    size="large"
                    onClick={handleGenerate}
                    loading={loading}
                    className="w-full bg-blue-600 hover:bg-blue-700"
                    icon={<SearchOutlined />}
                  >
                    Generate
                  </Button>
                </div>
              </Col>
            </Row>
          </div>
        </Card>

        {/* Results Table */}
        <Card className="shadow" styles={{ body: { padding: '16px' } }}>
          {statementData.length > 0 ? (
            <Table
              columns={columns}
              dataSource={statementData.map((item, idx) => ({ ...item, key: idx.toString() }))}
              pagination={{ pageSize: 20 }}
              scroll={{ x: 1200 }}
              size="small"
              loading={loading}
            />
          ) : (
            <div className="border-2 border-dashed border-slate-200 rounded p-4 h-96 flex items-center justify-center">
              <div className="text-center space-y-3">
                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto">
                  <FileTextOutlined className="text-xl text-blue-600" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-sm font-semibold text-slate-700">
                    Statement Preview Area
                  </h3>
                  <p className="text-xs text-slate-500 max-w-md mx-auto">
                    Select wing, branch, and date then click Generate to view the annual member statement.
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

export default AnnualMemberStatement;
