import React, { useState } from 'react';
import { Input, Button, Card, Typography, Table, Checkbox } from 'antd';
import { SettingOutlined, PlusOutlined } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';

const { Text } = Typography;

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
  const [tableData, setTableData] = useState<TrialBalanceItem[]>(() => {
    // Generate initial 35 rows
    return Array.from({ length: 35 }, (_, index) => ({
      key: `${index + 1}`,
      srNo: index + 1,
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

  const updateTableData = (key: string, field: keyof TrialBalanceItem, value: string) => {
    setTableData(prev =>
      prev.map(item =>
        item.key === key ? { ...item, [field]: value } : item
      )
    );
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
      align: 'center',
    },
    {
      title: 'Particulars',
      dataIndex: 'particulars',
      key: 'particulars',
      width: 200,
      render: (text, record) => (
        <Input
          value={text}
          onChange={(e) => updateTableData(record.key, 'particulars', e.target.value)}
          className="border-0 bg-transparent p-1"
          placeholder="Enter particulars"
          size="small"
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
          onChange={(e) => updateTableData(record.key, 'code', e.target.value)}
          className="border-0 bg-transparent p-1"
          placeholder="Code"
          size="small"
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
              size="small"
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
              size="small"
            />
          ),
        },
      ],
    },
    {
      title: 'Opening',
      dataIndex: 'opening',
      key: 'opening',
      width: 80,
      render: (text, record) => (
        <Input
          value={text}
          onChange={(e) => updateTableData(record.key, 'opening', e.target.value)}
          className="border-0 bg-transparent p-1"
          placeholder="Opening"
          size="small"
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
          onChange={(e) => updateTableData(record.key, 'dr', e.target.value)}
          className="border-0 bg-transparent p-1"
          placeholder="Dr"
          size="small"
        />
      ),
    },
    {
      title: 'Current Receipt',
      dataIndex: 'currentReceipt',
      key: 'currentReceipt',
      width: 100,
      render: (text, record) => (
        <Input
          value={text}
          onChange={(e) => updateTableData(record.key, 'currentReceipt', e.target.value)}
          className="border-0 bg-transparent p-1"
          placeholder="Receipt"
          size="small"
        />
      ),
    },
    {
      title: 'Progressive Payment',
      dataIndex: 'progressivePayment',
      key: 'progressivePayment',
      width: 120,
      render: (text, record) => (
        <Input
          value={text}
          onChange={(e) => updateTableData(record.key, 'progressivePayment', e.target.value)}
          className="border-0 bg-transparent p-1"
          placeholder="Payment"
          size="small"
        />
      ),
    },
    {
      title: 'Balance Credit',
      dataIndex: 'balanceCredit',
      key: 'balanceCredit',
      width: 100,
      render: (text, record) => (
        <Input
          value={text}
          onChange={(e) => updateTableData(record.key, 'balanceCredit', e.target.value)}
          className="border-0 bg-transparent p-1"
          placeholder="Credit"
          size="small"
        />
      ),
    },
    {
      title: 'Balance Debit',
      dataIndex: 'balanceDebit',
      key: 'balanceDebit',
      width: 100,
      render: (text, record) => (
        <Input
          value={text}
          onChange={(e) => updateTableData(record.key, 'balanceDebit', e.target.value)}
          className="border-0 bg-transparent p-1"
          placeholder="Debit"
          size="small"
        />
      ),
    },
    {
      title: 'Title For Total',
      dataIndex: 'titleForTotal',
      key: 'titleForTotal',
      width: 120,
      render: (text, record) => (
        <Input
          value={text}
          onChange={(e) => updateTableData(record.key, 'titleForTotal', e.target.value)}
          className="border-0 bg-transparent p-1"
          placeholder="Title"
          size="small"
        />
      ),
    },
  ];

  return (
    <div className="h-screen flex flex-col overflow-auto bg-slate-50 p-3">
      <div className="max-w-full mx-auto w-full">
        {/* Control Panel */}
        <Card className="mb-3 shadow-sm">
          <div className="space-y-3">
            {/* Schedule Name */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-3">
              <Text className="text-sm font-medium text-slate-700 whitespace-nowrap min-w-fit">
                <SettingOutlined className="mr-2 text-teal-600" />
                Schedule Name:
              </Text>
              <Input
                value={scheduleName}
                onChange={(e) => setScheduleName(e.target.value)}
                className="flex-1"
                placeholder="Enter schedule name"
              />
            </div>

            {/* Template Name */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-3">
              <Text className="text-sm font-medium text-slate-700 whitespace-nowrap min-w-fit">
                Template Name:
              </Text>
              <Input
                value={templateName}
                onChange={(e) => setTemplateName(e.target.value)}
                className="flex-1 max-w-sm"
                placeholder="Enter template name"
              />
            </div>

            {/* Branch Name */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-3 pt-2 border-t border-slate-200">
              <Text className="text-sm font-medium text-slate-700 whitespace-nowrap min-w-fit">
                Branch:
              </Text>
              <Input
                value={branchName}
                onChange={(e) => setBranchName(e.target.value)}
                className="flex-1 max-w-md"
                placeholder="Enter branch name"
              />
            </div>
          </div>
        </Card>

        {/* Data Table */}
        <Card className="shadow">
          <div className="mb-3 flex justify-between items-center">
            <Text className="text-sm font-semibold text-slate-700">
              Trial Balance Configuration
            </Text>
            <Button
              type="dashed"
              icon={<PlusOutlined />}
              onClick={addNewRow}
              size="small"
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
              scroll={{ x: 1600 }}
              bordered
              size="small"
            />
          </div>
        </Card>
      </div>
    </div>
  );
};

export default DefineTrialBalance;
