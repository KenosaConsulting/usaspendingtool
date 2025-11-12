import React from 'react';

type Accessor<T extends Record<string, unknown>> =
  | keyof T
  | string
  | ((row: T) => unknown);

export interface Column<T extends Record<string, unknown>> {
  header: string;
  accessor: Accessor<T>;
  cell?: (value: unknown, row: T) => React.ReactNode;
}

interface DataTableProps<T extends Record<string, unknown>> {
  data: T[];
  columns: Column<T>[];
}

function getValue<T extends Record<string, unknown>>(
  row: T,
  accessor: Accessor<T>
): unknown {
  if (typeof accessor === 'function') {
    return accessor(row);
  }

  if (typeof accessor === 'string') {
    return accessor.split('.').reduce<unknown>((value, key) => {
      if (value === null || value === undefined) {
        return undefined;
      }
      if (typeof value !== 'object') {
        return undefined;
      }
      return (value as Record<string, unknown>)[key];
    }, row);
  }

  return row[accessor];
}

export default function DataTable<T extends Record<string, unknown>>({
  data,
  columns,
}: DataTableProps<T>): React.ReactElement {
  if (data.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        No data available
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead className="bg-gray-50 border-b">
          <tr>
            {columns.map((column, idx) => (
              <th
                key={idx}
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {data.map((row, rowIdx) => (
            <tr key={rowIdx} className="hover:bg-gray-50">
              {columns.map((column, colIdx) => {
                const value = getValue(row, column.accessor);
                return (
                  <td key={colIdx} className="px-6 py-4 whitespace-nowrap text-sm">
                    {column.cell ? column.cell(value, row) : value}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
