import { useState } from "react";
import { Typography, Radio, Input, Select, Table, Button } from 'antd';
import { PlusOutlined } from '@ant-design/icons';

const { Text } = Typography;
const { Option } = Select;
const { TextArea } = Input;

interface RowData {
  code: string;
  name: string;
  amount: string;
  rdNo: string;
}

const PaymentVoucherCreation = () => {
  const [voucherNo, setVoucherNo] = useState("");
  const [transDate] = useState("01-Apr-2015");
  const [paymentType, setPaymentType] = useState("payment");
  const [memberNo, setMemberNo] = useState("");
  const [officeNo, setOfficeNo] = useState("");
  const [rows, setRows] = useState<RowData[]>([]);
  const [narration, setNarration] = useState("");

  const totalAmount = rows.reduce((acc, row) => acc + Number(row.amount || 0), 0);

  const addRow = () => {
    setRows([...rows, { code: "", name: "", amount: "", rdNo: "" }]);
  };

  const updateRow = (index: number, field: keyof RowData, value: string) => {
    const updated = [...rows];
    if (updated[index]) {
      updated[index][field] = value;
      setRows(updated);
    }
  };

  const tableColumns = [
    {
      title: 'Code',
      dataIndex: 'code',
      key: 'code',
      width: '20%',
      render: (text: string, _: RowData, index: number) => (
        <Input
          value={text}
          onChange={(e) => updateRow(index, 'code', e.target.value)}
          className="border-0 p-0"
          size="small"
        />
      ),
    },
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
      width: '40%',
      render: (text: string, _: RowData, index: number) => (
        <Input
          value={text}
          onChange={(e) => updateRow(index, 'name', e.target.value)}
          className="border-0 p-0"
          size="small"
        />
      ),
    },
    {
      title: 'Amount',
      dataIndex: 'amount',
      key: 'amount',
      width: '20%',
      render: (text: string, _: RowData, index: number) => (
        <Input
          type="number"
          value={text}
          onChange={(e) => updateRow(index, 'amount', e.target.value)}
          className="border-0 p-0"
          size="small"
        />
      ),
    },
    {
      title: 'RD Sr.No',
      dataIndex: 'rdNo',
      key: 'rdNo',
      width: '20%',
      render: (text: string, _: RowData, index: number) => (
        <Input
          value={text}
          onChange={(e) => updateRow(index, 'rdNo', e.target.value)}
          className="border-0 p-0"
          size="small"
        />
      ),
    },
  ];

  return (
    <div className="h-screen flex flex-col overflow-auto bg-white">
      {/* Content Area */}
      <div className="flex-1 p-3 overflow-auto">
        {/* Voucher No & Trans Date */}
        <div className="flex justify-between items-center mb-3 p-3 bg-slate-50 border border-slate-200 rounded shadow-sm">
          <div className="flex items-center gap-3">
            <Text className="text-xs font-semibold text-purple-700">
              Voucher No.
            </Text>
            <Select
              value={voucherNo}
              onChange={setVoucherNo}
              className="w-48"
              placeholder="Select Voucher"
            >
              <Option value="V001">V001</Option>
              <Option value="V002">V002</Option>
              <Option value="V003">V003</Option>
            </Select>
          </div>
          <div className="text-right">
            <Text className="text-xs font-semibold text-purple-700 mr-2">
              Trans Date :
            </Text>
            <Text className="text-sm font-bold text-blue-600">
              {transDate}
            </Text>
          </div>
        </div>

        {/* Payment Type Section */}
        <div className="bg-slate-50 p-3 rounded border border-slate-200 mb-3 shadow-sm">
          <Radio.Group
            value={paymentType}
            onChange={(e) => setPaymentType(e.target.value)}
            className="flex gap-3"
          >
            <Radio value="payment" className="text-sm font-medium text-purple-700">
              Payment
            </Radio>
            <Radio value="general" className="text-sm font-medium text-purple-700">
              General Payment
            </Radio>
          </Radio.Group>
        </div>

        {/* Member and Office Section */}
        <div className="bg-slate-50 p-3 rounded border border-slate-200 mb-3 shadow-sm">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
            {/* Member No */}
            <div className="space-y-2">
              <Text className="text-xs font-semibold text-purple-700">
                Member No.
                <span className="text-red-500 ml-1">*</span>
              </Text>
              <Input
                value={memberNo}
                onChange={(e) => setMemberNo(e.target.value)}
                className="rounded"
                placeholder=""
              />
              <Text className="text-xs text-blue-600">
                (For List Press PgUp Key)
              </Text>
            </div>

            {/* Office No */}
            <div className="space-y-2">
              <Text className="text-xs font-semibold text-purple-700">
                Office No
                <span className="text-red-500 ml-1">*</span>
              </Text>
              <Input
                value={officeNo}
                onChange={(e) => setOfficeNo(e.target.value)}
                className="rounded"
                placeholder=""
              />
            </div>
          </div>

          {/* Total Amount */}
          <div className="flex justify-end">
            <div className="bg-white px-3 py-2 rounded border border-blue-200 shadow-sm">
              <Text className="text-xs font-semibold text-purple-700 mr-2">
                Total Amount
              </Text>
              <Text className="text-sm font-bold text-blue-600">
                {totalAmount.toFixed(2)}
              </Text>
            </div>
          </div>
        </div>

        {/* Table Section */}
        <div className="mb-3">
          <div className="bg-white rounded border border-gray-200 overflow-hidden shadow-sm">
            <Table
              columns={tableColumns}
              dataSource={rows.map((row, index) => ({ ...row, key: index }))}
              pagination={false}
              size="small"
              className="custom-table"
              locale={{ emptyText: 'No entries added yet' }}
            />
            <div className="p-3 border-t border-gray-200 bg-slate-50">
              <Button
                type="dashed"
                onClick={addRow}
                icon={<PlusOutlined />}
                className="w-full border-dashed border-teal-300 text-teal-600 hover:border-teal-500 hover:text-teal-700 font-medium text-sm"
              >
                Add New Entry
              </Button>
            </div>
          </div>
        </div>

        {/* Narration Section */}
        <div className="space-y-2">
          <Text className="text-xs font-semibold text-purple-700">
            Narration
          </Text>
          <TextArea
            value={narration}
            onChange={(e) => setNarration(e.target.value)}
            className="rounded"
            rows={3}
            placeholder="Enter narration details..."
          />
        </div>
      </div>
    </div>
  );
};

export default PaymentVoucherCreation;
