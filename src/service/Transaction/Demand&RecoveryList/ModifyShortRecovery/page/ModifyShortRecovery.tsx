import React from 'react';
import { Card, Select, Button, Row, Col, Typography, Space, Table } from 'antd';
import {
  LeftOutlined,
  RightOutlined,
  DoubleLeftOutlined,
  DoubleRightOutlined,
  PlusOutlined,
  DeleteOutlined,
  DownOutlined,
  ToolOutlined
} from '@ant-design/icons';
import useAccessRecovery from '../hooks/useAccessRecovery';

const { Text } = Typography;
const { Option } = Select;

// Main Component
const ModifyShortRecovery: React.FC = () => {
  const {
    formData,
    updateFormData,
    navigateFirst,
    navigatePrevious,
    navigateNext,
    navigateLast,
    addNewRecord,
    deleteRecord
  } = useAccessRecovery();

  // Table columns for member data
  const memberColumns = [
    {
      title: 'ID',
      dataIndex: 'id',
      key: 'id',
      width: '25%',
    },
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
      width: '25%',
    },
    {
      title: 'Member No',
      dataIndex: 'memberNo',
      key: 'memberNo',
      width: '25%',
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      width: '25%',
    },
  ];

  const memberData: any[] = [];

  return (
    <div className="h-screen flex flex-col overflow-auto bg-slate-50 p-3">
      <div className="max-w-5xl mx-auto w-full">
        {/* Select Wing Section */}
        <Card className="mb-3 shadow-sm">
          <Row gutter={[12, 12]} align="middle">
            <Col xs={24} sm={8} md={6}>
              <Text className="text-pink-600 font-semibold text-sm whitespace-nowrap">
                Select Wing
              </Text>
            </Col>
            <Col xs={24} sm={16} md={18}>
              <Select
                value={formData.selectedWing}
                onChange={(value) => updateFormData('selectedWing', value)}
                placeholder="Select Wing"
                className="w-full"
                suffixIcon={<DownOutlined className="text-slate-400" />}
              >
                <Option value="Wing A">Wing A</Option>
                <Option value="Wing B">Wing B</Option>
                <Option value="Wing C">Wing C</Option>
                <Option value="Wing D">Wing D</Option>
              </Select>
            </Col>
          </Row>
        </Card>

        {/* Navigation Controls */}
        <Card className="mb-3 shadow" styles={{ body: { padding: '16px' } }}>
          <div className="flex flex-wrap items-center gap-2">
            {/* First Record Button */}
            <Button
              onClick={navigateFirst}
              icon={<DoubleLeftOutlined />}
              className="font-medium shadow-sm"
            />

            {/* Previous Record Button */}
            <Button
              onClick={navigatePrevious}
              icon={<LeftOutlined />}
              className="font-medium shadow-sm"
            />

            {/* Record Display */}
            <div className="px-4 py-2 bg-white border border-slate-300 rounded text-sm min-w-24 text-center font-medium text-slate-700">
              {formData.currentRecord} / {formData.totalRecords || 0}
            </div>

            {/* Next Record Button */}
            <Button
              onClick={navigateNext}
              icon={<RightOutlined />}
              className="font-medium shadow-sm"
            />

            {/* Last Record Button */}
            <Button
              onClick={navigateLast}
              icon={<DoubleRightOutlined />}
              className="font-medium shadow-sm"
            />

            {/* Add New Record Button */}
            <Button
              onClick={addNewRecord}
              icon={<PlusOutlined />}
              className="ml-4 font-medium shadow-sm text-green-600 border-green-500 hover:text-green-700 hover:border-green-600"
              title="Add New Record"
            />

            {/* Delete Record Button */}
            <Button
              onClick={deleteRecord}
              icon={<DeleteOutlined />}
              className="font-medium shadow-sm text-red-600 border-red-500 hover:text-red-700 hover:border-red-600"
              title="Delete Record"
            />
          </div>
        </Card>

        {/* Member Section */}
        <div className="space-y-3 mb-3">
          <div className="flex items-center space-x-2">
            <Text className="text-pink-600 font-semibold text-sm">Member</Text>
            <span className="text-blue-500 text-xl font-bold">*</span>
          </div>

          {/* Member Data Table */}
          <Card className="shadow">
            <Table
              columns={memberColumns}
              dataSource={memberData}
              pagination={false}
              size="small"
              bordered
              scroll={{ x: 'max-content' }}
              locale={{
                emptyText: (
                  <div className="py-16 text-center">
                    <div className="space-y-2">
                      <ToolOutlined className="text-2xl text-gray-300" />
                      <p className="text-gray-500 text-sm">No member records available</p>
                      <p className="text-gray-400 text-xs">Member data will appear here</p>
                    </div>
                  </div>
                ),
              }}
            />
          </Card>
        </div>

        {/* Action Buttons */}
        <Row justify="center" className="mt-2">
          <Col>
            <Space size="middle" wrap>
              <Button className="px-4 font-medium shadow-sm">
                Refresh
              </Button>
              <Button className="px-4 font-medium shadow-sm">
                Save
              </Button>
              <Button
                type="primary"
                className="px-4 font-medium shadow"
              >
                Close
              </Button>
            </Space>
          </Col>
        </Row>
      </div>
    </div>
  );
};

export default ModifyShortRecovery;
