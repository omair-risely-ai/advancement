import React from 'react';

export interface ErrorCardProps {
  error: string;
  details?: string;
}

const ErrorCard: React.FC<ErrorCardProps> = ({ error, details }) => {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg border border-red-200 dark:border-red-800 shadow-sm my-4 max-w-2xl">
      <div className="border-b border-red-200 dark:border-red-800 p-4 bg-white dark:bg-gray-800">
        <div className="flex items-start justify-between">
          <div>
            <h3 className="text-base font-semibold text-red-900 dark:text-red-400">⚠️ Error</h3>
            <p className="text-sm text-red-700 dark:text-red-400/80 mt-1">Something went wrong</p>
          </div>
        </div>
      </div>

      <div className="p-6">
        <div className="flex items-start gap-3">
          <div className="flex-shrink-0 text-3xl">❌</div>
          <div className="flex-1">
            <p className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2">{error}</p>
            {details && (
              <p className="text-sm text-gray-600 dark:text-gray-400 bg-gray-50 dark:bg-gray-900/50 p-3 rounded border border-gray-200 dark:border-gray-700">
                {details}
              </p>
            )}
          </div>
        </div>
      </div>

      <div className="bg-red-50 dark:bg-red-900/20 px-4 py-3 border-t border-red-100 dark:border-red-800">
        <p className="text-sm text-gray-700 dark:text-gray-300">
          <strong className="text-red-900 dark:text-red-400">Suggestion:</strong>{' '}
          <span className="text-gray-800 dark:text-gray-300">
            Try rephrasing your request or contact support if the issue persists.
          </span>
        </p>
      </div>

      <div className="flex items-center gap-3 px-4 py-3 border-t border-gray-200 dark:border-gray-700">
        <button className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors">
          <span className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">👍</span>
        </button>
        <button className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors">
          <span className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">👎</span>
        </button>
        <button className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors">
          <span className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">📋</span>
        </button>
      </div>
    </div>
  );
};

export default ErrorCard;
