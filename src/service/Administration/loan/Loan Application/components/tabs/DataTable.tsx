// DataTable.tsx

import React, { useState } from 'react';
import { Trash2, Plus, Check, X } from 'lucide-react';
import { useTableData } from '../../hooks/useTableData';
import type { TableColumn } from '../../types/table';

// Simple button component
const Button = ({
  children,
  onClick,
  className = '',
  variant = 'default',
  size = 'default',
  ...props
}: {
  children: React.ReactNode;
  onClick?: () => void;
  className?: string;
  variant?: 'default' | 'outline' | 'ghost' | 'link';
  size?: 'default' | 'sm' | 'lg';
} & React.ButtonHTMLAttributes<HTMLButtonElement>) => {
  const baseStyles = 'inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none';
  const variantStyles = {
    default: 'bg-primary text-primary-foreground hover:bg-primary/90',
    outline: 'border border-input hover:bg-accent hover:text-accent-foreground',
    ghost: 'hover:bg-accent hover:text-accent-foreground',
    link: 'underline-offset-4 hover:underline text-primary',
  };
  const sizeStyles = {
    default: 'h-10 py-2 px-4',
    sm: 'h-8 px-3 rounded-md text-sm',
    lg: 'h-11 px-8 rounded-md',
  };

  return (
    <button
      className={`${baseStyles} ${variantStyles[variant]} ${sizeStyles[size]} ${className}`}
      onClick={onClick}
      {...props}
    >
      {children}
    </button>
  );
};

// Simple input component
const Input = ({
  value,
  onChange,
  type = 'text',
  className = '',
  ...props
}: {
  value: any;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  type?: string;
  className?: string;
} & React.InputHTMLAttributes<HTMLInputElement>) => {
  return (
    <input
      type={type}
      value={value}
      onChange={onChange}
      className={`flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
      {...props}
    />
  );
};

// Simple classNames utility
function classNames(...classes: (string | boolean | undefined)[]) {
  return classes.filter(Boolean).join(' ');
}

export interface DataTableProps<T> {
  data: T[];
  columns: TableColumn<T>[];
  onDataChange: (data: T[]) => void;
  className?: string;
  showAddButton?: boolean;
}

function DataTable<T extends { id?: number } & Record<string, any>>({
  data,
  columns,
  onDataChange,
  className = '',
  showAddButton = true
}: DataTableProps<T>) {
  const { addRow, updateRow, deleteRow } = useTableData(data, onDataChange);
  const [editingCell, setEditingCell] = useState<{id: number | null; field: keyof T | null}>({ id: null, field: null });
  const [editValue, setEditValue] = useState<any>('');

  const handleCellClick = (id: number, field: keyof T) => {
    setEditingCell({ id, field });
    setEditValue(data.find(item => item.id === id)?.[field] || '');
  };

  const handleCellChange = (id: number, field: keyof T, value: any) => {
    updateRow(id, field, value);
    setEditingCell({ id: null, field: null });
  };

  const cancelEdit = () => {
    setEditingCell({ id: null, field: null });
  };

  const handleDelete = (id: number) => {
    deleteRow(id);
  };

  const handleAddRow = () => {
    const newRow = columns.reduce<Record<string, any>>((acc, column) => {
      acc[column.key as string] = column.type === 'checkbox' ? false : '';
      return acc;
    }, {});
    addRow(newRow as Omit<T, 'id'>);
  };

  const handleKeyDown = (e: React.KeyboardEvent, id: number, field: keyof T) => {
    if (e.key === 'Enter') {
      handleCellChange(id, field, editValue);
    } else if (e.key === 'Escape') {
      cancelEdit();
    }
  };

  const renderCell = (row: T, column: TableColumn<T>) => {
    if (row.id === undefined) return null;
    const rowId = row.id as number;
    const isEditing = editingCell.id === rowId && editingCell.field === column.key;
    const value = row[column.key as keyof T];
    
    if (isEditing) {
      return (
        <div className="flex items-center space-x-2">
          <Input
            type={column.type === 'number' ? 'number' : 'text'}
            value={editValue}
            onChange={(e) => setEditValue(column.type === 'number' ? Number(e.target.value) : e.target.value)}
            onKeyDown={(e) => handleKeyDown(e, rowId, column.key)}
            autoFocus
          />
          <Button 
            onClick={() => handleCellChange(rowId, column.key, editValue)}
            className="h-8 w-8 p-0"
            variant="ghost"
            size="sm"
          >
            <Check className="h-4 w-4" />
          </Button>
          <Button 
            onClick={cancelEdit}
            className="h-8 w-8 p-0"
            variant="ghost"
            size="sm"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      );
    }

    // Handle different column types
    switch (column.type) {
      case 'checkbox':
        return (
          <input
            type="checkbox"
            checked={Boolean(value)}
            onChange={(e) => updateRow(rowId, column.key, e.target.checked)}
            className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
          />
        );

      case 'select':
        return (
          <select
            value={String(value)}
            onChange={(e) => updateRow(rowId, column.key, e.target.value)}
            className="w-full p-2 border rounded"
          >
            {column.options?.map((option: { value: string; label: string }) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        );

      case 'date':
        return (
          <input
            type="text"
            value={String(value)}
            onChange={(e) => updateRow(rowId, column.key, e.target.value)}
            className="w-full p-2 border rounded"
          />
        );

      case 'number':
        return (
          <input
            type="number"
            value={String(value)}
            onChange={(e) => updateRow(rowId, column.key, Number(e.target.value))}
            className="w-full p-2 border rounded"
            step={column.step || '1'}
          />
        );

      default:
        return (
          <div 
            onClick={() => handleCellClick(rowId, column.key)}
            className="min-h-[40px] p-2 hover:bg-gray-50 cursor-pointer w-full border rounded"
          >
            {String(value)}
          </div>
        );
    }
  };

  return (
    <div className={`w-full overflow-auto ${className}`}>
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-16">
              #
            </th>
            {columns.map((column) => (
              <th
                key={String(column.key)}
                className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                style={{ width: column.width }}
              >
                {column.header}
                {column.required && <span className="text-red-500 ml-1">*</span>}
              </th>
            ))}
            <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider w-24">
              Actions
            </th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {data.map((row, index) => (
            <tr key={row.id} className="hover:bg-gray-50">
              <td className="px-4 py-3 text-sm text-gray-900 font-medium">
                {index + 1}
              </td>
              {columns.map((column) => (
                <td key={String(column.key)} className="px-4 py-3">
                  {renderCell(row, column)}
                </td>
              ))}
              <td className="px-4 py-3 text-right">
                <Button
                  onClick={() => row.id !== undefined && deleteRow(row.id)}
                  disabled={data.length === 1 || row.id === undefined}
                  className="text-red-600 hover:text-red-800 disabled:text-gray-400 disabled:cursor-not-allowed"
                  title={row.id === undefined ? 'Cannot delete unsaved row' : 'Delete row'}
                  variant="ghost"
                  size="sm"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      
      {showAddButton && (
        <div className="bg-gray-50 px-4 py-3 border-t border-gray-200">
          <Button
            onClick={handleAddRow}
            variant="outline"
            size="sm"
            className="text-blue-600 border-blue-600 hover:bg-blue-50"
          >
            <Plus className="mr-1 h-4 w-4" />
            Add Row
          </Button>
        </div>
      )}
    </div>
  );
}

export default DataTable;