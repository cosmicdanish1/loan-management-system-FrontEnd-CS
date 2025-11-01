import React, { useState } from 'react';
import { Card, Input, Select, Button, Row, Col, Typography, Space, Table, Checkbox, Radio } from 'antd';
import { 
  SettingOutlined, 
  SearchOutlined, 
  SaveOutlined, 
  ClearOutlined, 
  CloseOutlined,
  FileTextOutlined,
  TableOutlined
} from '@ant-design/icons';

const { Title, Text } = Typography;
const { Option } = Select;

interface CertificateField {
  key: string;
  name: string;
  field: string;
  row: number;
  col: number;
  visible: boolean;
  inWo: string;
  length: number;
}

interface CertificateParameterData {
  formatName: string;
  accountType: string;
  detailFormatName: string;
  fields: CertificateField[];
}

const CertificateParameterSetting: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'format' | 'detail'>('format');
  const [data, setData] = useState<CertificateParameterData>({
    formatName: '',
    accountType: 'Fixed Deposit - FD',
    detailFormatName: '',
    fields: [
      {
        key: '1',
        name: 'Member Name',
        field: 'memberName',
        row: 1,
        col: 1,
        visible: true,
        inWo: '',
        length: 50
      },
      {
        key: '2',
        name: 'Certificate No',
        field: 'certificateNo',
        row: 2,
        col: 1,
        visible: true,
        inWo: '',
        length: 20
      },
      {
        key: '3',
        name: 'Deposit Amount',
        field: 'depositAmount',
        row: 3,
        col: 1,
        visible: true,
        inWo: '',
        length: 15
      },
      {
        key: '4',
        name: 'Interest Rate',
        field: 'interestRate',
        row: 4,
        col: 1,
        visible: true,
        inWo: '',
        length: 10
      },
      {
        key: '5',
        name: 'Maturity Date',
        field: 'maturityDate',
        row: 5,
        col: 1,
        visible: true,
        inWo: '',
        length: 12
      }
    ]
  });

  const updateField = (field: keyof CertificateParameterData, value: any) => {
    setData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const updateTableField = (key: string, field: keyof CertificateField, value: any) => {
    setData(prev => ({
      ...prev,
      fields: prev.fields.map(item => 
        item.key === key ? { ...item, [field]: value } : item
      )
    }));
  };

  const handleFind = () => {
    console.log('Find certificate parameters');
  };

  const handleSave = () => {
    console.log('Saving certificate parameters:', data);
  };

  const handleCancel = () => {
    setData({
      formatName: '',
      accountType: 'Fixed Deposit - FD',
      detailFormatName: '',
      fields: data.fields.map(field => ({ ...field, visible: true }))
    });
  };

  const handleExit = () => {
    console.log('Exit certificate parameters');
  };

  // Table columns for detail setting
  const columns = [
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
      width: '20%',
      className: 'bg-blue-50 font-medium text-blue-800',
      render: (text: string, record: CertificateField) => (
        <Input
          value={text}
          onChange={(e) => updateTableField(record.key, 'name', e.target.value)}
          size="small"
          style={{ borderRadius: '4px' }}
        />
      ),
    },
    {
      title: 'Field',
      dataIndex: 'field',
      key: 'field',
      width: '15%',
      className: 'bg-blue-50 font-medium text-blue-800',
      render: (text: string, record: CertificateField) => (
        <Input
          value={text}
          onChange={(e) => updateTableField(record.key, 'field', e.target.value)}
          size="small"
          style={{ borderRadius: '4px' }}
        />
      ),
    },
    {
      title: 'Row',
      dataIndex: 'row',
      key: 'row',
      width: '10%',
      className: 'bg-blue-50 font-medium text-blue-800',
      render: (value: number, record: CertificateField) => (
        <Input
          type="number"
          value={value}
          onChange={(e) => updateTableField(record.key, 'row', parseInt(e.target.value) || 0)}
          size="small"
          style={{ borderRadius: '4px' }}
        />
      ),
    },
    {
      title: 'Col',
      dataIndex: 'col',
      key: 'col',
      width: '10%',
      className: 'bg-blue-50 font-medium text-blue-800',
      render: (value: number, record: CertificateField) => (
        <Input
          type="number"
          value={value}
          onChange={(e) => updateTableField(record.key, 'col', parseInt(e.target.value) || 0)}
          size="small"
          style={{ borderRadius: '4px' }}
        />
      ),
    },
    {
      title: 'Visible',
      dataIndex: 'visible',
      key: 'visible',
      width: '10%',
      className: 'bg-blue-50 font-medium text-blue-800',
      render: (checked: boolean, record: CertificateField) => (
        <Checkbox
          checked={checked}
          onChange={(e) => updateTableField(record.key, 'visible', e.target.checked)}
        />
      ),
    },
    {
      title: 'InWo',
      dataIndex: 'inWo',
      key: 'inWo',
      width: '15%',
      className: 'bg-blue-50 font-medium text-blue-800',
      render: (text: string, record: CertificateField) => (
        <Input
          value={text}
          onChange={(e) => updateTableField(record.key, 'inWo', e.target.value)}
          size="small"
          style={{ borderRadius: '4px' }}
        />
      ),
    },
    {
      title: 'Length',
      dataIndex: 'length',
      key: 'length',
      width: '10%',
      className: 'bg-blue-50 font-medium text-blue-800',
      render: (value: number, record: CertificateField) => (
        <Input
          type="number"
          value={value}
          onChange={(e) => updateTableField(record.key, 'length', parseInt(e.target.value) || 0)}
          size="small"
          style={{ borderRadius: '4px' }}
        />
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
                CERTIFICATE PARAMETER SETTING
              </Title>
            </div>
          </div>

          {/* Content Area */}
          <div className="bg-white p-6">
            {/* Tab Selection */}
            <Card 
              className="mb-6 border border-slate-200 shadow-sm"
              style={{ 
                borderRadius: '8px',
                background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)'
              }}
              styles={{ body: { padding: '20px' } }}
            >
              <div className="mb-4">
                <Text className="text-pink-600 font-semibold text-lg">Certificate Parameters Setting</Text>
              </div>
              
              <Radio.Group
                value={activeTab}
                onChange={(e) => setActiveTab(e.target.value)}
                className="flex gap-8"
              >
                <Radio value="format" className="text-slate-700 font-medium text-lg">
                  <FileTextOutlined className="mr-2" />
                  Certificate Format Setting
                </Radio>
                <Radio value="detail" className="text-slate-700 font-medium text-lg">
                  <TableOutlined className="mr-2" />
                  Certificate Detail Setting
                </Radio>
              </Radio.Group>
            </Card>

            {/* Format Setting Tab */}
            {activeTab === 'format' && (
              <Card 
                className="mb-6 border border-slate-200 shadow-sm"
                style={{ 
                  borderRadius: '8px',
                  background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)'
                }}
                styles={{ body: { padding: '20px' } }}
              >
                <div className="mb-4">
                  <Text className="text-pink-600 font-semibold text-lg">Format Setting</Text>
                </div>
                
                <Row gutter={[24, 16]}>
                  <Col xs={24} sm={12} md={8}>
                    <div className="space-y-2">
                      <Text className="text-pink-600 font-semibold text-sm">Format Name</Text>
                      <Input
                        value={data.formatName}
                        onChange={(e) => updateField('formatName', e.target.value)}
                        placeholder="Enter format name"
                        size="large"
                        style={{ borderRadius: '6px' }}
                      />
                    </div>
                  </Col>

                  <Col xs={24} sm={12} md={8}>
                    <div className="space-y-2">
                      <Text className="text-pink-600 font-semibold text-sm">Account Type</Text>
                      <Select
                        value={data.accountType}
                        onChange={(value) => updateField('accountType', value)}
                        placeholder="Select account type"
                        className="w-full"
                        size="large"
                        style={{ borderRadius: '6px' }}
                      >
                        <Option value="Fixed Deposit - FD">Fixed Deposit - FD</Option>
                        <Option value="Savings Account - SA">Savings Account - SA</Option>
                        <Option value="Current Account - CA">Current Account - CA</Option>
                        <Option value="Recurring Deposit - RD">Recurring Deposit - RD</Option>
                      </Select>
                    </div>
                  </Col>
                </Row>
              </Card>
            )}

            {/* Detail Setting Tab */}
            {activeTab === 'detail' && (
              <Card 
                className="mb-6 border border-slate-200 shadow-sm"
                style={{ 
                  borderRadius: '8px',
                  background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)'
                }}
                styles={{ body: { padding: '20px' } }}
              >
                <div className="mb-4">
                  <Text className="text-pink-600 font-semibold text-lg">Detail Page Setting</Text>
                </div>
                
                <Row gutter={[24, 16]} className="mb-6">
                  <Col xs={24} sm={12} md={8}>
                    <div className="space-y-2">
                      <Text className="text-pink-600 font-semibold text-sm">
                        Format Name <span className="text-red-500">*</span>
                      </Text>
                      <Input
                        value={data.detailFormatName}
                        onChange={(e) => updateField('detailFormatName', e.target.value)}
                        placeholder="Enter format name"
                        size="large"
                        style={{ borderRadius: '6px' }}
                      />
                    </div>
                  </Col>
                </Row>

                {/* Fields Table */}
                <div className="bg-white rounded-xl border-2 border-gray-200 overflow-hidden">
                  <Table
                    columns={columns}
                    dataSource={data.fields}
                    pagination={false}
                    className="certificate-table"
                    size="middle"
                    scroll={{ x: 'max-content' }}
                  />
                </div>
              </Card>
            )}

            {/* Action Buttons */}
            <Row justify="center" className="mt-8">
              <Col>
                <Space size="large" wrap>
                  <Button
                    onClick={handleFind}
                    icon={<SearchOutlined />}
                    size="large"
                    className="px-8 py-2 h-auto font-semibold border-blue-300 text-blue-600 hover:border-blue-400 hover:text-blue-700"
                    style={{ 
                      borderRadius: '8px',
                      minWidth: '120px'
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
                    className="px-8 py-2 h-auto font-semibold border-orange-300 text-orange-600 hover:border-orange-400 hover:text-orange-700"
                    style={{ 
                      borderRadius: '8px',
                      minWidth: '120px'
                    }}
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={handleExit}
                    icon={<CloseOutlined />}
                    size="large"
                    className="px-8 py-2 h-auto font-semibold border-red-300 text-red-600 hover:border-red-400 hover:text-red-700"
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
                  Active Tab: <span className="font-semibold text-gray-800">
                    {activeTab === 'format' ? 'Format Setting' : 'Detail Setting'}
                  </span>
                </span>
                <span className="text-gray-600">
                  Account Type: <span className="font-semibold text-gray-800">
                    {data.accountType}
                  </span>
                </span>
              </div>
              <div className="text-gray-500 text-sm">
                Certificate Parameter Configuration System
              </div>
            </div>
          </div>
        </Card>
      </div>

      <style dangerouslySetInnerHTML={{
        __html: `
          .certificate-table .ant-table-thead > tr > th {
            background: linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%) !important;
            color: #1e40af !important;
            font-weight: 600 !important;
            border-bottom: 2px solid #93c5fd !important;
            text-align: center !important;
          }
          
          .certificate-table .ant-table-tbody > tr:hover > td {
            background: #f0f9ff !important;
          }
          
          .certificate-table .ant-table-tbody > tr > td {
            border-bottom: 1px solid #e5e7eb !important;
            padding: 8px 12px !important;
            text-align: center !important;
          }
        `
      }} />
    </div>
  );
};

export default CertificateParameterSetting;