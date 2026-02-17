'use client';

import React from 'react';

export interface DataTableCardProps {
  title: string;
  subtitle?: string;
  headers: string[];
  rows: {
    cells: React.ReactNode[];
    badge?: {
      text: string;
      variant: 'success' | 'warning' | 'danger' | 'info';
    };
  }[];
  reasoning?: string;
}

const DataTableCard: React.FC<DataTableCardProps> = ({
  title,
  subtitle,
  headers,
  rows,
  reasoning
}) => {
  const getBadgeColor = (variant: 'success' | 'warning' | 'danger' | 'info') => {
    switch (variant) {
      case 'success':
        return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400';
      case 'warning':
        return 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400';
      case 'danger':
        return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400';
      case 'info':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400';
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm my-4">
      {/* Header */}
      <div className="border-b border-gray-200 dark:border-gray-700 p-4 bg-white dark:bg-gray-800">
        <div className="flex items-start justify-between">
          <div>
            <h3 className="text-base font-semibold text-gray-900 dark:text-gray-100">{title}</h3>
            {subtitle && <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">{subtitle}</p>}
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50 dark:bg-gray-900/50 border-b border-gray-200 dark:border-gray-700">
            <tr>
              {headers.map((header, idx) => (
                <th
                  key={idx}
                  className="px-4 py-2 text-left text-xs font-medium text-gray-600 dark:text-gray-400 uppercase tracking-wider"
                >
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
            {rows.map((row, rowIdx) => (
              <tr key={rowIdx} className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                {row.cells.map((cell, cellIdx) => (
                  <td key={cellIdx} className="px-4 py-3 text-sm text-gray-900 dark:text-gray-100">
                    <div className="flex items-center gap-2">
                      {cell}
                      {cellIdx === 0 && row.badge && (
                        <span
                          className={`px-2 py-0.5 rounded-full text-xs font-medium ${getBadgeColor(row.badge.variant)}`}
                        >
                          {row.badge.text}
                        </span>
                      )}
                    </div>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Card Actions */}
      <div className="flex items-center gap-3 px-4 py-3 border-t border-gray-200 dark:border-gray-700">
        <button className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors" title="Like">
          <span className="text-gray-400 hover:text-gray-600">👍</span>
        </button>
        <button className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors" title="Dislike">
          <span className="text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-400">👎</span>
        </button>
        <button className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors" title="Copy">
          <span className="text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-400">📋</span>
        </button>
      </div>
    </div>
  );
};

export default DataTableCard;
