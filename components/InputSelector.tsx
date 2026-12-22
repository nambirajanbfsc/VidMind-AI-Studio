
import React from 'react';
import { InputType } from '../types';
import { INPUT_TYPE_OPTIONS } from '../constants';

interface InputSelectorProps {
  selectedType: InputType;
  onChange: (type: InputType) => void;
}

const InputSelector: React.FC<InputSelectorProps> = ({ selectedType, onChange }) => {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2 md:gap-3"> {/* Adjusted for more items */}
      {INPUT_TYPE_OPTIONS.map(({ id, label, icon: Icon }) => (
        <button
          key={id}
          onClick={() => onChange(id)}
          className={`p-2 sm:p-3 border-2 rounded-lg flex flex-col items-center justify-center space-y-1 sm:space-y-2 transition-all duration-150 ease-in-out
            ${selectedType === id 
              ? 'bg-pink-500 border-pink-400 text-white shadow-lg scale-105' 
              : 'bg-violet-700 border-violet-600 hover:bg-violet-600 hover:border-violet-500 text-gray-200 hover:text-white'
            }`}
          aria-pressed={selectedType === id}
          title={label}
        >
          <Icon className="w-6 h-6 sm:w-8 sm:h-8 mb-0.5 sm:mb-1" />
          <span className="text-[10px] sm:text-xs font-medium text-center leading-tight">{label}</span>
        </button>
      ))}
    </div>
  );
};

export default InputSelector;
