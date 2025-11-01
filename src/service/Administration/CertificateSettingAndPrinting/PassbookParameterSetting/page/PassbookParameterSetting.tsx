import React, { useState } from 'react';
import { Card, Input, Select, Button, Row, Col, Typography, Space, Table, Checkbox, Tabs } from 'antd';
import { 
  SettingOutlined, 
  BookOutlined, 
  BankOutlined, 
  FileTextOutlined,
  SaveOutlined,
  ClearOutlined,
  SearchOutlined,
  CloseOutlined
} from '@ant-design/icons';

const { Title, Text } = Typography;
const { Option } = Select;
const { TabPane } = Tabs;

interface BankPassbookSettings {
  formatName: string;
  accountType: string;
}

interface PageSettings {
  bankFormat: string;
  totalPages: string;
  linesPerPage: string;
  lineStartNumber: string;
  incrementLevel: string;
}

interface DetailField {
  name: string;
  row: number;
  col: number;
  visible: boolean;
}

interface FirstPageField {
  name: string;
  row: number;
  col: number;
  displayNameFlag: boolean;
  visibleFlag: boolean;
}

interface PassbookParameters {
  bankPassbookSettings: BankPassbookSettings;
  pageSettings: PageSettings;
  detailPageSetting: {
    bankFormat: string;
    fields: DetailField[];
  };
  firstPageSetting: {
    formatForBank: string;
    fields: FirstPageField[];
  };
}

const PassbookParameterSetting: React.FC = () => {
  const [parameters, setParameters] = useState<PassbookParameters>({
    bankPassbookSettings: {
      formatName: '',
      accountType: 'Saving Bank - SE'
    },
    pageSettings: {
      bankFormat: '',
      totalPages: '',
      linesPerPage: '',
      lineStartNumber: '',
      incrementLevel: ''
    },
    detailPageSetting: {
      bankFormat: '',
      fields: [
        { name: 'Date', row: 1, col: 1, visible: true },
        { name: 'Particulars', row: 1, col: 2, visible: true },
        { name: 'Withdrawal', row: 1, col: 3, visible: true },
        { name: 'Deposit', row: 1, col: 4, visible: true },
        { name: 'Balance', row: 1, col: 5, visible: true },
        { name: 'Initial', row: 1, col: 6, visible: false }
      ]
    },
    firstPageSetting: {
      formatForBank: '',
      fields: [
        { name: 'Member Name', row: 1, col: 1, displayNameFlag: true, visibleFlag: true },
        { name: 'Account Number', row: 2, col: 1, displayNameFlag: true, visibleFlag: true },
        { name: 'Address', row: 3, col: 1, displayNameFlag: true, visibleFlag: true },
        { name: 'Phone', row: 4, col: 1, displayNameFlag: false, visibleFlag: true },
        { name: 'Opening Date', row: 5, col: 1, displayNameFlag: true, visibleFlag: true }
      ]
    }
  });

  const updateBankSettings = (field: keyof BankPassbookSettings, value: string) => {
    setParameters(prev => ({
      ...prev,
      bankPassbookSettings: {
        ...prev.bankPassbookSettings,
        [field]: value
      }
    }));
  };

  const updatePageSettings = (field: keyof PageSettings, value: string) => {
    setParameters(prev => ({
      ...prev,
      pageSettings: {
        ...prev.pageSettings,
        [field]: value
      }
    }));
  };

  const handleSave = () => {
    console.log('Saving passbook parameters:', parameters);
    // Add save logic here
  };

  const handleFind = () => {
    console.log('Finding passbook parameters');
    // Add find logic here
  };

  const handleCancel = () => {
    console.log('Cancelling changes');
    // Add cancel logic here
  };

  const handleExit = () => {
    console.log('Exiting passbook parameters');
    // Add exit logic here
  };

  // Detail page table columns
  const detailColumns = [
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
      className: 'bg-blue-50 font-medium text-blue-800',
    },
    {
      title: 'Row',
      dataIndex: 'row',
      key: 'row',
      className: 'bg-blue-50 font-medium text-blue-800',
    },
    {
      title: 'Col',
      dataIndex: 'col',
      key: 'col',
      className: 'bg-blue-50 font-medium text-blue-800',
    },
    {
      title: 'Visible',
      dataIndex: 'visible',
      key: 'visible',
      className: 'bg-blue-50 font-medium text-blue-800',
      render: (visible: boolean) => (
        <Checkbox checked={visible} disabled />
      ),
    },
  ];

  // First page table columns
  const firstPageColumns = [
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
      className: 'bg-green-50 font-medium text-green-800',
    },
    {
      title: 'Row',
      dataIndex: 'row',
      key: 'row',
      className: 'bg-green-50 font-medium text-green-800',
    },
    {
      title: 'Col',
      dataIndex: 'col',
      key: 'col',
      className: 'bg-green-50 font-medium text-green-800',
    },
    {
      title: 'Name Flag',
      dataIndex: 'displayNameFlag',
      key: 'displayNameFlag',
      className: 'bg-green-50 font-medium text-green-800',
      render: (flag: boolean) => (
        <Checkbox checked={flag} disabled />
      ),
    },
    {
      title: 'Visible',
      dataIndex: 'visibleFlag',
      key: 'visibleFlag',
      className: 'bg-green-50 font-medium text-green-800',
      render: (flag: boolean) => (
        <Checkbox checked={flag} disabled />
      ),
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 p-4">
      <div className="max-w-7xl mx-auto">
        <Card
          className="shadow-2xl border-0 rounded-2xl overflow-hidden"
          styles={{ body: { padding: 0 } }}
        >
          {/* Header Section */}
          <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 px-6 py-4">
            <div className="flex items-center space-x-3">
              <SettingOutlined className="text-white text-2xl" />
              <Title level={3} className="text-white mb-0 font-bold">
                PASSBOOK PARAMETER SETTING
              </Title>
            </div>
          </div>

          {/* Content Area */}
          <div className="bg-white p-6">
            <Tabs defaultActiveKey="1" size="large" className="passbook-tabs">
              {/* Bank Pass Book Settings Tab */}
              <TabPane 
                tab={
                  <span className="flex items-center gap-2">
                    <BankOutlined />
                    Bank Pass Book Settings
                  </span>
                } 
                key="1"
              >
                <Card 
                  className="border border-slate-200 shadow-sm"
                  style={{ 
                    borderRadius: '8px',
                    background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)'
                  }}
                  styles={{ body: { padding: '20px' } }}
                >
                  <Row gutter={[24, 16]}>
                    <Col xs={24} md={12}>
                      <div className="space-y-2">
                        <Text className="text-pink-600 font-semibold text-sm">Format Name</Text>
                        <Input
                          value={parameters.bankPassbookSettings.formatName}
                          onChange={(e) => updateBankSettings('formatName', e.target.value)}
                          placeholder="Enter format name"
                          size="large"
                          style={{ borderRadius: '6px' }}
                        />
                      </div>
                    </Col>

                    <Col xs={24} md={12}>
                      <div className="space-y-2">
                        <Text className="text-pink-600 font-semibold text-sm">Account Type</Text>
                        <Select
                          value={parameters.bankPassbookSettings.accountType}
                          onChange={(value) => updateBankSettings('accountType', value)}
                          className="w-full"
                          size="large"
                          style={{ borderRadius: '6px' }}
                        >
                          <Option value="Saving Bank - SE">Saving Bank - SE</Option>
                          <Option value="Current Account">Current Account</Option>
                          <Option value="Fixed Deposit">Fixed Deposit</Option>
                          <Option value="Recurring Deposit">Recurring Deposit</Option>
                        </Select>
                      </div>
                    </Col>
                  </Row>
                </Card>
              </TabPane>

              {/* Page Setting Tab */}
              <TabPane 
                tab={
                  <span className="flex items-center gap-2">
                    <FileTextOutlined />
                    Page Setting
                  </span>
                } 
                key="2"
              >
                <Card 
                  className="border border-slate-200 shadow-sm"
                  style={{ 
                    borderRadius: '8px',
                    background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)'
                  }}
                  styles={{ body: { padding: '20px' } }}
                >
                  <Row gutter={[24, 16]}>
                    <Col xs={24} sm={12} md={8}>
                      <div className="space-y-2">
                        <Text className="text-pink-600 font-semibold text-sm">Bank Format</Text>
                        <Input
                          value={parameters.pageSettings.bankFormat}
                          onChange={(e) => updatePageSettings('bankFormat', e.target.value)}
                          placeholder="Enter bank format"
                          size="large"
                          style={{ borderRadius: '6px' }}
                        />
                      </div>
                    </Col>

                    <Col xs={24} sm={12} md={8}>
                      <div className="space-y-2">
                        <Text className="text-pink-600 font-semibold text-sm">Total Pages</Text>
                        <Input
                          value={parameters.pageSettings.totalPages}
                          onChange={(e) => updatePageSettings('totalPages', e.target.value)}
                          placeholder="Enter total pages"
                          size="large"
                          style={{ borderRadius: '6px' }}
                        />
                      </div>
                    </Col>

                    <Col xs={24} sm={12} md={8}>
                      <div className="space-y-2">
                        <Text className="text-pink-600 font-semibold text-sm">Lines Per Page</Text>
                        <Input
                          value={parameters.pageSettings.linesPerPage}
                          onChange={(e) => updatePageSettings('linesPerPage', e.target.value)}
                          placeholder="Enter lines per page"
                          size="large"
                          style={{ borderRadius: '6px' }}
                        />
                      </div>
                    </Col>

                    <Col xs={24} sm={12} md={8}>
                      <div className="space-y-2">
                        <Text className="text-pink-600 font-semibold text-sm">Line Start Number</Text>
                        <Input
                          value={parameters.pageSettings.lineStartNumber}
                          onChange={(e) => updatePageSettings('lineStartNumber', e.target.value)}
                          placeholder="Enter line start number"
                          size="large"
                          style={{ borderRadius: '6px' }}
                        />
                      </div>
                    </Col>

                    <Col xs={24} sm={12} md={8}>
                      <div className="space-y-2">
                        <Text className="text-pink-600 font-semibold text-sm">Increment Level</Text>
                        <Input
                          value={parameters.pageSettings.incrementLevel}
                          onChange={(e) => updatePageSettings('incrementLevel', e.target.value)}
                          placeholder="Enter increment level"
                          size="large"
                          style={{ borderRadius: '6px' }}
                        />
                      </div>
                    </Col>
                  </Row>
                </Card>
              </TabPane>

              {/* Pass Book Detail Page Tab */}
              <TabPane 
                tab={
                  <span className="flex items-center gap-2">
                    <BookOutlined />
                    Pass Book Detail Page
                  </span>
                } 
                key="3"
              >
                <Card 
                  className="border border-slate-200 shadow-sm"
                  style={{ 
                    borderRadius: '8px',
                    background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)'
                  }}
                  styles={{ body: { padding: '20px' } }}
                >
                  <div className="mb-6">
                    <Text className="text-pink-600 font-semibold text-sm">Bank Format</Text>
                    <Input
                      value={parameters.detailPageSetting.bankFormat}
                      onChange={(e) => setParameters(prev => ({
                        ...prev,
                        detailPageSetting: {
                          ...prev.detailPageSetting,
                          bankFormat: e.target.value
                        }
                      }))}
                      placeholder="Enter bank format"
                      size="large"
                      style={{ borderRadius: '6px' }}
                      className="mt-2"
                    />
                  </div>

                  <div className="bg-white rounded-xl border-2 border-gray-200 overflow-hidden">
                    <Table
                      columns={detailColumns}
                      dataSource={parameters.detailPageSetting.fields}
                      pagination={false}
                      size="middle"
                      rowKey="name"
                    />
                  </div>
                </Card>
              </TabPane>

              {/* First Page Settings Tab */}
              <TabPane 
                tab={
                  <span className="flex items-center gap-2">
                    <FileTextOutlined />
                    First Page Settings
                  </span>
                } 
                key="4"
              >
                <Card 
                  className="border border-slate-200 shadow-sm"
                  style={{ 
                    borderRadius: '8px',
                    background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)'
                  }}
                  styles={{ body: { padding: '20px' } }}
                >
                  <div className="mb-6">
                    <Text className="text-pink-600 font-semibold text-sm">Format For Bank</Text>
                    <Input
                      value={parameters.firstPageSetting.formatForBank}
                      onChange={(e) => setParameters(prev => ({
                        ...prev,
                        firstPageSetting: {
                          ...prev.firstPageSetting,
                          formatForBank: e.target.value
                        }
                      }))}
                      placeholder="Enter format for bank"
                      size="large"
                      style={{ borderRadius: '6px' }}
                      className="mt-2"
                    />
                  </div>

                  <div className="bg-white rounded-xl border-2 border-gray-200 overflow-hidden">
                    <Table
                      columns={firstPageColumns}
                      dataSource={parameters.firstPageSetting.fields}
                      pagination={false}
                      size="middle"
                      rowKey="name"
                    />
                  </div>
                </Card>
              </TabPane>
            </Tabs>

            {/* Action Buttons */}
            <Row justify="center" className="mt-8">
              <Col>
                <Space size="large" wrap>
                  <Button
                    onClick={handleFind}
                    icon={<SearchOutlined />}
                    size="large"
                    className="px-8 py-2 h-auto font-semibold"
                    style={{ 
                      borderRadius: '8px',
                      minWidth: '120px',
                      borderColor: '#3b82f6',
                      color: '#3b82f6'
                    }}
                  >
                    Find
                  </Button>
                  <Button
                    type="primary"
                    onClick={handleSave}
                    icon={<SaveOutlined />}
                    size="large"
                    className="px-8 py-2 h-auto font-semibold shadow-lg hover:shadow-xl"
                    style={{ 
                      background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                      borderColor: 'transparent',
                      borderRadius: '8px',
                      minWidth: '120px'
                    }}
                  >
                    Save
                  </Button>
                  <Button
                    onClick={handleCancel}
                    icon={<ClearOutlined />}
                    size="large"
                    className="px-8 py-2 h-auto font-semibold"
                    style={{ 
                      borderRadius: '8px',
                      minWidth: '120px',
                      borderColor: '#f59e0b',
                      color: '#f59e0b'
                    }}
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={handleExit}
                    icon={<CloseOutlined />}
                    size="large"
                    danger
                    className="px-8 py-2 h-auto font-semibold"
                    style={{ 
                      borderRadius: '8px',
                      minWidth: '120px'
                    }}
                  >
                    Exit
                  </Button>
                </Space>
              </Col>
            </Row>
          </div>

          {/* Status Bar */}
          <div className="bg-gradient-to-r from-gray-100 to-indigo-100 px-6 py-4 border-t border-gray-200">
            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-3">
              <div className="flex flex-wrap items-center gap-4 text-sm">
                <span className="text-gray-600">
                  Format: <span className="font-semibold text-gray-800">
                    {parameters.bankPassbookSettings.formatName || 'Not Set'}
                  </span>
                </span>
                <span className="text-gray-600">
                  Account Type: <span className="font-semibold text-gray-800">
                    {parameters.bankPassbookSettings.accountType}
                  </span>
                </span>
              </div>
              <div className="text-gray-500 text-sm">
                Passbook Parameter Configuration System
              </div>
            </div>
          </div>
        </Card>
      </div>

      <style dangerouslySetInnerHTML={{
        __html: `
          .passbook-tabs .ant-tabs-tab {
            font-weight: 600 !important;
            color: #6b46c1 !important;
          }
          
          .passbook-tabs .ant-tabs-tab-active {
            color: #3b82f6 !important;
          }
          
          .passbook-tabs .ant-tabs-ink-bar {
            background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%) !important;
          }
        `
      }} />
    </div>
  );
};

export default PassbookParameterSetting;