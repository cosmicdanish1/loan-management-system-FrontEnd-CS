import React, { useState } from 'react';
import { Input, Button, Card, Typography, Table, Checkbox } from 'antd';
import { SettingOutlined, PrinterOutlined, PlusOutlined } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';

const { Title, Text } = Typography;

interface TrialBalanceItem {
  key: string;
  srNo: number;
  particulars: string;
  code: string;
  rangeFrom: string;
  rangeTo: string;
  opening: string;
  dr: string;
  currentReceipt: string;
  progressivePayment: string;
  balanceCredit: string;
  balanceDebit: string;
  titleForTotal: string;
  selected: boolean;
}

const DefineTrialBalance: React.FC = () => {
  const [scheduleName, setScheduleName] = useState<string>('');
  const [templateName, setTemplateName] = useState<string>('');
  const [branchName, setBranchName] = useState<string>('');
  const [tableData, setTableData] = useState<TrialBalanceItem[]>([
    {
      key: '1',
      srNo: 1,
      particulars: '',
      code: '',
      rangeFrom: '',
      rangeTo: '',
      opening: '',
      dr: '',
      currentReceipt: '',
      progressivePayment: '',
      balanceCredit: '',
      balanceDebit: '',
      titleForTotal: '',
      selected: false
    }
  ]);

  const handleRowSelect = (key: string, checked: boolean) => {
    setTableData(prev =>
      prev.map(item =>
        item.key === key ? { ...item, selected: checked } : item
      )
    );
  };

  const addNewRow = () => {
    const newRow: TrialBalanceItem = {
      key: `${tableData.length + 1}`,
      srNo: tableData.length + 1,
      particulars: '',
      code: '',
      rangeFrom: '',
      rangeTo: '',
      opening: '',
      dr: '',
      currentReceipt: '',
      progressivePayment: '',
      balanceCredit: '',
      balanceDebit: '',
      titleForTotal: '',
      selected: false
    };
    setTableData(prev => [...prev, newRow]);
  };

  const columns: ColumnsType<TrialBalanceItem> = [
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
      title: 'Particulars',
      dataIndex: 'particulars',
      key: 'particulars',
      width: 200,
      render: (text, record) => (
        <Input
          value={text}
          onChange={(e) => {
            setTableData(prev =>
              prev.map(item =>
                item.key === record.key ? { ...item, particulars: e.target.value } : item
              )
            );
          }}
          className="border-0 bg-transparent p-1"
          placeholder="Enter particulars"
        />
      ),
    },
    {
      title: 'Code',
      dataIndex: 'code',
      key: 'code',
      width: 80,
      render: (text, record) => (
        <Input
          value={text}
          onChange={(e) => {
            setTableData(prev =>
              prev.map(item =>
                item.key === record.key ? { ...item, code: e.target.value } : item
              )
            );
          }}
          className="border-0 bg-transparent p-1"
          placeholder="Code"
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
              onChange={(e) => {
                setTableData(prev =>
                  prev.map(item =>
                    item.key === record.key ? { ...item, rangeFrom: e.target.value } : item
                  )
                );
              }}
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
              onChange={(e) => {
                setTableData(prev =>
                  prev.map(item =>
                    item.key === record.key ? { ...item, rangeTo: e.target.value } : item
                  )
                );
              }}
              className="border-0 bg-transparent p-1"
              placeholder="To"
            />
          ),
        },
      ],
    },
    {
      title: 'Opening',
      dataIndex: 'opening',
      key: 'opening',
      width: 100,
      render: (text, record) => (
        <Input
          value={text}
          onChange={(e) => {
            setTableData(prev =>
              prev.map(item =>
                item.key === record.key ? { ...item, opening: e.target.value } : item
              )
            );
          }}
          className="border-0 bg-transparent p-1"
          placeholder="Opening"
        />
      ),
    },
    {
      title: 'Dr',
      dataIndex: 'dr',
      key: 'dr',
      width: 80,
      render: (text, record) => (
        <Input
          value={text}
          onChange={(e) => {
            setTableData(prev =>
              prev.map(item =>
                item.key === record.key ? { ...item, dr: e.target.value } : item
              )
            );
          }}
          className="border-0 bg-transparent p-1"
          placeholder="Dr"
        />
      ),
    },
    {
      title: 'Current',
      children: [
        {
          title: 'Receipt',
          dataIndex: 'currentReceipt',
          key: 'currentReceipt',
          width: 100,
          render: (text, record) => (
            <Input
              value={text}
              onChange={(e) => {
                setTableData(prev =>
                  prev.map(item =>
                    item.key === record.key ? { ...item, currentReceipt: e.target.value } : item
                  )
                );
              }}
              className="border-0 bg-transparent p-1"
              placeholder="Receipt"
            />
          ),
        },
      ],
    },
    {
      title: 'Progressive',
      children: [
        {
          title: 'Payment',
          dataIndex: 'progressivePayment',
          key: 'progressivePayment',
          width: 100,
          render: (text, record) => (
            <Input
              value={text}
              onChange={(e) => {
                setTableData(prev =>
                  prev.map(item =>
                    item.key === record.key ? { ...item, progressivePayment: e.target.value } : item
                  )
                );
              }}
              className="border-0 bg-transparent p-1"
              placeholder="Payment"
            />
          ),
        },
      ],
    },
    {
      title: 'Balance',
      children: [
        {
          title: 'Credit',
          dataIndex: 'balanceCredit',
          key: 'balanceCredit',
          width: 100,
          render: (text, record) => (
            <Input
              value={text}
              onChange={(e) => {
                setTableData(prev =>
                  prev.map(item =>
                    item.key === record.key ? { ...item, balanceCredit: e.target.value } : item
                  )
                );
              }}
              className="border-0 bg-transparent p-1"
              placeholder="Credit"
            />
          ),
        },
        {
          title: 'Debit',
          dataIndex: 'balanceDebit',
          key: 'balanceDebit',
          width: 100,
          render: (text, record) => (
            <Input
              value={text}
              onChange={(e) => {
                setTableData(prev =>
                  prev.map(item =>
                    item.key === record.key ? { ...item, balanceDebit: e.target.value } : item
                  )
                );
              }}
              className="border-0 bg-transparent p-1"
              placeholder="Debit"
            />
          ),
        },
      ],
    },
    {
      title: 'Title for Total',
      dataIndex: 'titleForTotal',
      key: 'titleForTotal',
      width: 120,
      render: (text, record) => (
        <Input
          value={text}
          onChange={(e) => {
            setTableData(prev =>
              prev.map(item =>
                item.key === record.key ? { ...item, titleForTotal: e.target.value } : item
              )
            );
          }}
          className="border-0 bg-transparent p-1"
          placeholder="Title"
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
          <div className="bg-gradient-to-r from-indigo-600 via-blue-600 to-cyan-600 px-6 py-4">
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
              {/* Top Row - Schedule Name and Print Button */}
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
                <Button
                  type="primary"
                  icon={<PrinterOutlined />}
                  size="large"
                  className="modern-button bg-indigo-600 hover:bg-indigo-700 border-0 rounded-xl px-6"
                >
                  Print(Txt)
                </Button>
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
          <div className="bg-gradient-to-r from-blue-100 to-indigo-100 px-6 py-4 border-y border-blue-200">
            <div className="text-center">
              <Text className="text-lg font-bold text-blue-800">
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
                Trial Balance Configuration
              </Text>
              <Button
                type="dashed"
                icon={<PlusOutlined />}
                onClick={addNewRow}
                className="modern-button border-indigo-300 text-indigo-600 hover:border-indigo-500 hover:text-indigo-700"
              >
                Add Row
              </Button>
            </div>

            <div className="overflow-x-auto">
              <Table
                columns={columns}
                dataSource={tableData}
                pagination={false}
                className="modern-trial-balance-table"
                scroll={{ x: 1400 }}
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
                Define Trial Balance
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
          border-color: #4f46e5;
          box-shadow: 0 4px 12px rgba(79, 70, 229, 0.15);
        }
        
        .modern-input:focus {
          border-color: #4f46e5;
          box-shadow: 0 0 0 3px rgba(79, 70, 229, 0.1);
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
        
        .modern-trial-balance-table .ant-table-thead > tr > th {
          background: linear-gradient(135deg, #4f46e5 0%, #3b82f6 100%);
          color: white;
          font-weight: 700;
          text-align: center;
          border: 1px solid #3b82f6;
          padding: 12px 8px;
          font-size: 12px;
          letter-spacing: 0.5px;
        }
        
        .modern-trial-balance-table .ant-table-tbody > tr > td {
          padding: 8px;
          border: 1px solid #e5e7eb;
          background: white;
          vertical-align: middle;
        }
        
        .modern-trial-balance-table .ant-table-tbody > tr:hover > td {
          background-color: #f8fafc !important;
        }
        
        .modern-trial-balance-table .ant-table-tbody > tr:nth-child(even) > td {
          background-color: #f9fafb;
        }
        
        .modern-trial-balance-table .ant-table-tbody > tr:nth-child(even):hover > td {
          background-color: #f1f5f9 !important;
        }
        
        .modern-trial-balance-table .ant-input {
          font-size: 12px;
          min-height: 28px;
        }
        
        .modern-trial-balance-table .ant-checkbox-wrapper {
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
          .modern-trial-balance-table .ant-table-thead > tr > th {
            padding: 8px 4px;
            font-size: 10px;
          }
          
          .modern-trial-balance-table .ant-table-tbody > tr > td {
            padding: 4px;
          }
          
          .modern-trial-balance-table .ant-input {
            font-size: 11px;
            min-height: 24px;
          }
        }
        
        /* Tablet Responsive */
        @media (min-width: 769px) and (max-width: 1024px) {
          .modern-trial-balance-table .ant-table-thead > tr > th {
            padding: 10px 6px;
            font-size: 11px;
          }
        }
        
        /* Focus states for accessibility */
        .modern-input.ant-input:focus {
          border-color: #4f46e5 !important;
          box-shadow: 0 0 0 3px rgba(79, 70, 229, 0.1) !important;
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

export default DefineTrialBalance;
