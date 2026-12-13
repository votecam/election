import React from 'react';
import Icon from './Icon';

const Alert = ({ 
  type = 'info', 
  message, 
  onClose, 
  show = true 
}) => {
  if (!show) return null;

  const alertStyles = {
    success: {
      bg: 'bg-green-50',
      border: 'border-green-200',
      text: 'text-green-800',
      icon: 'text-green-400',
      closeButton: 'text-green-500 hover:text-green-700',
      iconBg: 'bg-green-100'
    },
    error: {
      bg: 'bg-red-50',
      border: 'border-red-200',
      text: 'text-red-800',
      icon: 'text-red-400',
      closeButton: 'text-red-500 hover:text-red-700',
      iconBg: 'bg-red-100'
    },
    warning: {
      bg: 'bg-yellow-50',
      border: 'border-yellow-200',
      text: 'text-yellow-800',
      icon: 'text-yellow-400',
      closeButton: 'text-yellow-500 hover:text-yellow-700',
      iconBg: 'bg-yellow-100'
    },
    info: {
      bg: 'bg-blue-50',
      border: 'border-blue-200',
      text: 'text-blue-800',
      icon: 'text-blue-400',
      closeButton: 'text-blue-500 hover:text-blue-700',
      iconBg: 'bg-blue-100'
    }
  };

  const style = alertStyles[type] || alertStyles.info;

  return (
    <div className={`rounded-md p-4 ${style.bg} ${style.border} border`}>
      <div className="flex">
        <div className="flex-shrink-0">
          <div className={`h-5 w-5 ${style.iconBg} rounded-full flex items-center justify-center`}>
            {type === 'success' && (
              <Icon name="check" />
            )}
            {type === 'error' && (
              <Icon name="close" />
            )}
            {type === 'warning' && (
              <Icon name="warning" />
            )}
            {type === 'info' && (
              <Icon name="info" />
            )}
          </div>
        </div>
        <div className="ml-3">
          <p className={`text-sm font-medium ${style.text}`}>{message}</p>
        </div>
        {onClose && (
          <div className="ml-auto pl-3">
            <div className="-mx-1.5 -my-1.5">
              <button
                type="button"
                className={`inline-flex rounded-md p-1.5 ${style.closeButton} focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-${type}-50 focus:ring-${type}-600`}
                onClick={onClose}
              >
                <span className="sr-only">Dismiss</span>
                <Icon name="close" className="h-5 w-5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Alert; 