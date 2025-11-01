import React, { useState } from "react";
import { Card, Typography, Radio, Input, Select, Table, Button } from 'antd';
import { FileTextOutlined, PlusOutlined } from '@ant-design/icons';

const { Title, Text } = Typography;
const { Option } = Select;
const { TextArea } = Input;

const PaymentVoucherCreation = () => {
  const [voucherNo, setVoucherNo] = useState("");
  const [transDate, setTransDate] = useState("01-Apr-2015");
  const [paymentType, setPaymentType] = useState("payment");
  const [memberNo, setMemberNo] = useState("");
  const [officeNo, setOfficeNo] = useState("");
  const [rows, setRows] = useState([]);
  const [narration, setNarration] = useState("");

  const totalAmount = rows.reduce((acc, row) => acc + Number(row.amount || 0), 0);

  const addRow = () => {
    setRows([...rows, { code: "", name: "", amount: "", rdNo: "" }]);
  };

  const updateRow = (index, field, value) => {
    const updated = [...rows];
    updated[index][field] = value;
    setRows(updated);
  };

  const tableColumns = [
    {
      title: 'Code',
      dataIndex: 'code',
      key: 'code',
      width: '20%',
      render: (text, record, index) => (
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
      render: (text, record, index) => (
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
      render: (text, record, index) => (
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
      render: (text, record, index) => (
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
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 p-4">
      <div className="max-w-7xl mx-auto">
        {/* Main Container Card */}
        <Card
          className="shadow-xl border-0 rounded-2xl"
          styles={{ body: { padding: 0 } }}
        >
          {/* Header Section */}
          <div className="bg-gradient-to-r from-teal-600 via-cyan-600 to-blue-600 px-6 py-4">
            <div className="flex items-center space-x-3">
              <FileTextOutlined className="text-white text-2xl" />
              <Title level={3} className="text-white mb-0 font-semibold">
                Voucher Creation
              </Title>
            </div>
          </div>

          {/* Content Area */}
          <div className="p-6 bg-white">
            {/* Voucher No & Trans Date */}
            <div className="flex justify-between items-center mb-6">
              <div className="flex items-center space-x-3">
                <Text className="text-sm font-semibold text-purple-700">
                  Voucher No.
                </Text>
                <Select
                  value={voucherNo}
                  onChange={setVoucherNo}
                  className="w-48"
                  size="large"
                  placeholder="Select Voucher"
                  popupClassName="z-[9999]"
                >
                  <Option value="V001">V001</Option>
                  <Option value="V002">V002</Option>
                  <Option value="V003">V003</Option>
                </Select>
              </div>
              <div className="text-right">
                <Text className="text-sm font-semibold text-purple-700 mr-2">
                  Trans Date :
                </Text>
                <Text className="text-lg font-bold text-blue-600">
                  {transDate}
                </Text>
              </div>
            </div>

            {/* Payment Type Section */}
            <div className="bg-gradient-to-r from-gray-50 to-blue-50 p-4 rounded-xl border-2 border-gray-200 mb-6">
              <Radio.Group
                value={paymentType}
                onChange={(e) => setPaymentType(e.target.value)}
                className="flex space-x-8"
              >
                <Radio value="payment" className="text-base font-semibold text-purple-700">
                  Payment
                </Radio>
                <Radio value="general" className="text-base font-semibold text-purple-700">
                  General Payment
                </Radio>
              </Radio.Group>
            </div>

            {/* Member and Office Section */}
            <div className="bg-gradient-to-r from-gray-50 to-blue-50 p-6 rounded-xl border-2 border-gray-200 mb-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-4">
                {/* Member No */}
                <div className="space-y-2">
                  <Text className="text-sm font-semibold text-purple-700">
                    Member No.
                    <span className="text-red-500 ml-1">*</span>
                  </Text>
                  <Input
                    value={memberNo}
                    onChange={(e) => setMemberNo(e.target.value)}
                    className="border-2 border-gray-200 rounded-xl hover:border-teal-500 focus:border-teal-500 focus:ring-2 focus:ring-teal-200 transition-all duration-300"
                    size="large"
                    placeholder=""
                  />
                  <Text className="text-xs text-blue-600">
                    (For List Press PgUp Key)
                  </Text>
                </div>

                {/* Office No */}
                <div className="space-y-2">
                  <Text className="text-sm font-semibold text-purple-700">
                    Office No
                    <span className="text-red-500 ml-1">*</span>
                  </Text>
                  <Input
                    value={officeNo}
                    onChange={(e) => setOfficeNo(e.target.value)}
                    className="border-2 border-gray-200 rounded-xl hover:border-teal-500 focus:border-teal-500 focus:ring-2 focus:ring-teal-200 transition-all duration-300"
                    size="large"
                    placeholder=""
                  />
                </div>
              </div>

              {/* Total Amount */}
              <div className="flex justify-end">
                <div className="bg-white px-4 py-2 rounded-lg border-2 border-blue-200">
                  <Text className="text-sm font-semibold text-purple-700 mr-3">
                    Total Amount
                  </Text>
                  <Text className="text-xl font-bold text-blue-600">
                    {totalAmount.toFixed(2)}
                  </Text>
                </div>
              </div>
            </div>

            {/* Table Section */}
            <div className="mb-6">
              <div className="bg-white rounded-xl border-2 border-gray-200 overflow-hidden">
                <Table
                  columns={tableColumns}
                  dataSource={rows.map((row, index) => ({ ...row, key: index }))}
                  pagination={false}
                  size="middle"
                  className="custom-table"
                  locale={{ emptyText: 'No entries added yet' }}
                />
                <div className="p-4 border-t border-gray-200 bg-gray-50">
                  <Button
                    type="dashed"
                    onClick={addRow}
                    icon={<PlusOutlined />}
                    className="w-full h-10 border-2 border-dashed border-teal-300 text-teal-600 hover:border-teal-500 hover:text-teal-700 font-medium"
                  >
                    Add New Entry
                  </Button>
                </div>
              </div>
            </div>

            {/* Narration Section */}
            <div className="space-y-2">
              <Text className="text-sm font-semibold text-purple-700">
                Narration
              </Text>
              <TextArea
                value={narration}
                onChange={(e) => setNarration(e.target.value)}
                className="border-2 border-gray-200 rounded-xl hover:border-teal-500 focus:border-teal-500 focus:ring-2 focus:ring-teal-200 transition-all duration-300"
                rows={4}
                placeholder="Enter narration details..."
              />
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default PaymentVoucherCreation;
