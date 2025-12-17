import React from 'react';
import { StatusType } from '../types';
import { STATUS_OPTIONS, STATUS_COLORS } from '../constants';

interface StatusCellProps {
  value: StatusType;
  onChange: (value: StatusType) => void;
}

const StatusCell: React.FC<StatusCellProps> = ({ value, onChange }) => {
  return (
    <div className="relative w-full h-full p-1">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value as StatusType)}
        className={`appearance-none w-full h-full px-2 py-1 text-xs font-semibold rounded border cursor-pointer outline-none focus:ring-2 focus:ring-blue-400 transition-colors ${STATUS_COLORS[value] || 'bg-gray-100'}`}
      >
        {STATUS_OPTIONS.map((option) => (
          <option key={option} value={option} className="bg-white text-gray-900">
            {option}
          </option>
        ))}
      </select>
      <div className="pointer-events-none absolute inset-y-0 right-2 flex items-center px-1 text-gray-500">
        <svg className="fill-current h-3 w-3" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
          <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
        </svg>
      </div>
    </div>
  );
};

export default StatusCell;