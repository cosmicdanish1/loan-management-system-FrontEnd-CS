import React, { useState } from 'react';
import { Input, Button, Card, Typography, Table, Checkbox } from 'antd';
import { SettingOutlined, PrinterOutlined, PlusOutlined } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';

const { Title, Text } = Typography;

interface BalanceSheetItem {
  key: string;
  srNo: number;
  opBal: string;
  particulars: string;
  bCod: string;
  level: string;
  rangeFrom: string;
  rangeTo: string;
  le: string;
  selected: boolean;
}

const DefineBalanceSheet: React.FC = () => {
  const [scheduleName, setScheduleName] = useState<string>('');
  const [templateName, setTemplateName] = useState<string>('');
  const [branchName, setBranchName] = useState<string>('');
  const [tableData, setTableData] = useState<BalanceSheetItem[]>(() => {
    // Generate initial 35 rows as shown in the screenshot
    return Array.from({ length: 35 }, (_, index) => ({
      key: `${index + 1}`,
      srNo: index + 1,
      opBal: '',
      particulars: '',
      bCod: '',
      level: '',
      rangeFrom: '',
      rangeTo: '',
      le: '',
      selected: false
    }));
  });

  const handleRowSelect = (key: string, checked: boolean) => {
    setTableData(prev => 
      prev.map(item => 
        item.key === key ? { ...item, selected: checked } : item
      )
    );
  };

  const addNewRow = () => {
    const newRow: BalanceSheetItem = {
      key: `${tableData.length + 1}`,
      srNo: tableData.length + 1,
      opBal: '',
      particulars: '',
      bCod: '',
      level: '',
      rangeFrom: '',
      rangeTo: '',
      le: '',
      selected: false
    };
    setTableData(prev => [...prev, newRow]);
  };

  const updateTableData = (key: string, field: keyof BalanceSheetItem, value: string) => {
    setTableData(prev =>
      prev.map(item =>
        item.key === key ? { ...item, [field]: value } : item
      )
    );
  };

  const columns: ColumnsType<BalanceSheetItem> = [
    {
      title: '',
      dataIndex: 'selected',
      key: 'selected',
      width: 40,
      render: (_, record) => (
        <Checkbox
          checked={record.selected}
          onChange={(e) => handleRowSelect(record.key, e.target.checked)}
        />
      ),
    },
    {
      title: 'Sr.No',
      dataIndex: 'srNo',
      key: 'srNo',
      width: 60,
      className: 'text-center font-semibold',
    },
    {
      title: 'OpBal',
      dataIndex: 'opBal',
      key: 'opBal',
      width: 80,
      render: (text, record) => (
        <Input
          value={text}
          onChange={(e) => updateTableData(record.key, 'opBal', e.target.value)}
          className="border-0 bg-transparent p-1"
          placeholder="OpBal"
        />
      ),
    },
    {
      title: 'Particulars',
      dataIndex: 'particulars',
      key: 'particulars',
      width: 250,
      render: (text, record) => (
        <Input
          value={text}
          onChange={(e) => updateTableData(record.key, 'particulars', e.target.value)}
          className="border-0 bg-transparent p-1"
          placeholder="Enter particulars"
        />
      ),
    },
    {
      title: 'BCod',
      dataIndex: 'bCod',
      key: 'bCod',
      width: 80,
      render: (text, record) => (
        <Input
          value={text}
          onChange={(e) => updateTableData(record.key, 'bCod', e.target.value)}
          className="border-0 bg-transparent p-1"
          placeholder="BCod"
        />
      ),
    },
    {
      title: 'Level',
      dataIndex: 'level',
      key: 'level',
      width: 80,
      render: (text, record) => (
        <Input
          value={text}
          onChange={(e) => updateTableData(record.key, 'level', e.target.value)}
          className="border-0 bg-transparent p-1"
          placeholder="Level"
        />
      ),
    },
    {
      title: 'Range',
      children: [
        {
          title: 'From',
          dataIndex: 'rangeFrom',
          key: 'rangeFrom',
          width: 80,
          render: (text, record) => (
            <Input
              value={text}
              onChange={(e) => updateTableData(record.key, 'rangeFrom', e.target.value)}
              className="border-0 bg-transparent p-1"
              placeholder="From"
            />
          ),
        },
        {
          title: 'To',
          dataIndex: 'rangeTo',
          key: 'rangeTo',
          width: 80,
          render: (text, record) => (
            <Input
              value={text}
              onChange={(e) => updateTableData(record.key, 'rangeTo', e.target.value)}
              className="border-0 bg-transparent p-1"
              placeholder="To"
            />
          ),
        },
      ],
    },
    {
      title: 'Le',
      dataIndex: 'le',
      key: 'le',
      width: 80,
      render: (text, record) => (
        <Input
          value={text}
          onChange={(e) => updateTableData(record.key, 'le', e.target.value)}
          className="border-0 bg-transparent p-1"
          placeholder="Le"
        />
      ),
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 p-4">
      <div className="max-w-full mx-auto">
        {/* Main Container Card */}
        <Card 
          className="shadow-xl border-0 rounded-2xl"
          bodyStyle={{ padding: 0 }}
        >
          {/* Header Section */}
          <div className="bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 px-6 py-4">
            <div className="flex items-center space-x-3">
              <SettingOutlined className="text-white text-2xl" />
              <Title level={3} className="text-white mb-0 font-semibold">
                DESIGN
              </Title>
            </div>
          </div>

          {/* Control Panel */}
          <div className="bg-gradient-to-r from-gray-50 to-blue-50 px-6 py-6">
            <div className="space-y-6">
              {/* Top Row - Schedule Name */}
              <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                <div className="flex flex-col sm:flex-row sm:items-center gap-4 flex-1">
                  <div className="flex items-center space-x-3 min-w-fit">
                    <Text className="text-sm font-semibold text-gray-700 whitespace-nowrap">
                      Schedule Name :
                    </Text>
                  </div>
                  <Input
                    value={scheduleName}
                    onChange={(e) => setScheduleName(e.target.value)}
                    className="modern-input flex-1"
                    size="large"
                    placeholder="Enter schedule name"
                  />
                </div>
              </div>

              {/* Template Name Row */}
              <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                <div className="flex items-center space-x-3 min-w-fit">
                  <Text className="text-sm font-semibold text-gray-700 whitespace-nowrap">
                    Template Name :
                  </Text>
                </div>
                <Input
                  value={templateName}
                  onChange={(e) => setTemplateName(e.target.value)}
                  className="modern-input flex-1 max-w-sm"
                  size="large"
                  placeholder="Enter template name"
                />
              </div>
            </div>
          </div>

          {/* Branch Section */}
          <div className="bg-gradient-to-r from-teal-100 to-cyan-100 px-6 py-4 border-y border-teal-200">
            <div className="text-center">
              <Text className="text-lg font-bold text-teal-800">
                Branch :
              </Text>
              <Input
                value={branchName}
                onChange={(e) => setBranchName(e.target.value)}
                className="modern-input ml-4 max-w-md"
                size="large"
                placeholder="Enter branch name"
              />
            </div>
          </div>

          {/* Data Table */}
          <div className="p-6 bg-white">
            <div className="mb-4 flex justify-between items-center">
              <Text className="text-lg font-semibold text-gray-700">
                Balance Sheet Configuration
              </Text>
              <Button
                type="dashed"
                icon={<PlusOutlined />}
                onClick={addNewRow}
                className="modern-button border-teal-300 text-teal-600 hover:border-teal-500 hover:text-teal-700"
              >
                Add Row
              </Button>
            </div>
            
            <div className="overflow-x-auto">
              <Table
                columns={columns}
                dataSource={tableData}
                pagination={{
                  pageSize: 20,
                  showSizeChanger: true,
                  showQuickJumper: true,
                  showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} items`,
                }}
                className="modern-balance-sheet-table"
                scroll={{ x: 1200 }}
                bordered
                size="small"
              />
            </div>
          </div>

          {/* Status Bar */}
          <div className="bg-gradient-to-r from-gray-100 to-blue-100 px-6 py-3 border-t border-gray-200">
            <div className="flex justify-between items-center text-sm">
              <div className="flex items-center space-x-4">
                <span className="text-gray-600">
                  Schedule: <span className="font-semibold text-gray-800">
                    {scheduleName || 'Not Set'}
                  </span>
                </span>
                <span className="text-gray-400">|</span>
                <span className="text-gray-600">
                  Template: <span className="font-semibold text-gray-800">
                    {templateName || 'Not Set'}
                  </span>
                </span>
                <span className="text-gray-400">|</span>
                <span className="text-gray-600">
                  Branch: <span className="font-semibold text-gray-800">
                    {branchName || 'Not Set'}
                  </span>
                </span>
              </div>
              <div className="text-gray-500">
                Define Balance Sheet
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* Custom Styles */}
      <style dangerouslySetInnerHTML={{
        __html: `
        .modern-input {
          border: 2px solid #e5e7eb;
          border-radius: 12px;
          transition: all 0.3s ease;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
        }
        
        .modern-input:hover {
          border-color: #14b8a6;
          box-shadow: 0 4px 12px rgba(20, 184, 166, 0.15);
        }
        
        .modern-input:focus {
          border-color: #14b8a6;
          box-shadow: 0 0 0 3px rgba(20, 184, 166, 0.1);
        }
        
        .modern-button {
          border-radius: 12px;
          transition: all 0.3s ease;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
        }
        
        .modern-button:hover {
          transform: translateY(-1px);
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        }
        
        .modern-balance-sheet-table .ant-table-thead > tr > th {
          background: linear-gradient(135deg, #14b8a6 0%, #06b6d4 100%);
          color: white;
          font-weight: 700;
          text-align: center;
          border: 1px solid #06b6d4;
          padding: 12px 8px;
          font-size: 12px;
          letter-spacing: 0.5px;
        }
        
        .modern-balance-sheet-table .ant-table-tbody > tr > td {
          padding: 8px;
          border: 1px solid #e5e7eb;
          background: white;
          vertical-align: middle;
        }
        
        .modern-balance-sheet-table .ant-table-tbody > tr:hover > td {
          background-color: #f0fdfa !important;
        }
        
        .modern-balance-sheet-table .ant-table-tbody > tr:nth-child(even) > td {
          background-color: #f9fafb;
        }
        
        .modern-balance-sheet-table .ant-table-tbody > tr:nth-child(even):hover > td {
          background-color: #ecfdf5 !important;
        }
        
        .modern-balance-sheet-table .ant-input {
          font-size: 12px;
          min-height: 28px;
        }
        
        .modern-balance-sheet-table .ant-checkbox-wrapper {
          display: flex;
          justify-content: center;
        }
        
        .ant-card {
          border-radius: 16px;
        }
        
        /* Ensure dropdowns appear above other elements */
        .ant-select-dropdown {
          z-index: 9999 !important;
        }
        
        /* Mobile Responsive */
        @media (max-width: 768px) {
          .modern-balance-sheet-table .ant-table-thead > tr > th {
            padding: 8px 4px;
            font-size: 10px;
          }
          
          .modern-balance-sheet-table .ant-table-tbody > tr > td {
            padding: 4px;
          }
          
          .modern-balance-sheet-table .ant-input {
            font-size: 11px;
            min-height: 24px;
          }
        }
        
        /* Tablet Responsive */
        @media (min-width: 769px) and (max-width: 1024px) {
          .modern-balance-sheet-table .ant-table-thead > tr > th {
            padding: 10px 6px;
            font-size: 11px;
          }
        }
        
        /* Focus states for accessibility */
        .modern-input.ant-input:focus {
          border-color: #14b8a6 !important;
          box-shadow: 0 0 0 3px rgba(20, 184, 166, 0.1) !important;
        }
        
        /* Smooth transitions */
        * {
          transition: all 0.3s ease;
        }
        `
      }} />
    </div>
  );
};

export default DefineBalanceSheet;
