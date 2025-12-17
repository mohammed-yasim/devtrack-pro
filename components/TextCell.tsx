import React, { useState, useEffect, useRef } from 'react';

interface TextCellProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}

const TextCell: React.FC<TextCellProps> = ({ value, onChange, placeholder, className = '' }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [tempValue, setTempValue] = useState(value);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setTempValue(value);
  }, [value]);

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isEditing]);

  const handleBlur = () => {
    setIsEditing(false);
    if (tempValue !== value) {
      onChange(tempValue);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      inputRef.current?.blur();
    } else if (e.key === 'Escape') {
      setTempValue(value);
      setIsEditing(false);
    }
  };

  if (isEditing) {
    return (
      <input
        ref={inputRef}
        type="text"
        className={`w-full h-full px-2 py-1 outline-none bg-blue-50 border-2 border-blue-400 rounded-sm text-sm ${className}`}
        value={tempValue}
        onChange={(e) => setTempValue(e.target.value)}
        onBlur={handleBlur}
        onKeyDown={handleKeyDown}
      />
    );
  }

  return (
    <div
      className={`w-full h-full px-2 py-2 cursor-text truncate min-h-[32px] hover:bg-gray-50 text-sm ${!value ? 'text-gray-400 italic' : ''} ${className}`}
      onClick={() => setIsEditing(true)}
      title={value}
    >
      {value || placeholder || '...'}
    </div>
  );
};

export default TextCell;