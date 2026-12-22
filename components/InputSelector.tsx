import React, { useMemo, useState, useEffect } from 'react';
import { InputType } from '../types';
import { INPUT_TYPE_OPTIONS, TOOL_CATEGORIES } from '../constants';

interface InputSelectorProps {
  selectedType: InputType;
  onChange: (type: InputType) => void;
}

const InputSelector: React.FC<InputSelectorProps> = ({ selectedType, onChange }) => {
  const categoryForSelected = useMemo(
    () =>
      TOOL_CATEGORIES.find((cat) => cat.tools.includes(selectedType))?.id ||
      TOOL_CATEGORIES[0].id,
    [selectedType]
  );

  const [activeCategoryId, setActiveCategoryId] = useState<string>(categoryForSelected);

  useEffect(() => {
    setActiveCategoryId(categoryForSelected);
  }, [categoryForSelected]);

  const activeCategory =
    TOOL_CATEGORIES.find((cat) => cat.id === activeCategoryId) || TOOL_CATEGORIES[0];

  const toolsInCategory = activeCategory.tools
    .map((id) => INPUT_TYPE_OPTIONS.find((opt) => opt.id === id))
    .filter((opt): opt is (typeof INPUT_TYPE_OPTIONS)[number] => Boolean(opt));

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-1.5 bg-zinc-950/70 p-1 rounded-xl border border-zinc-800">
        {TOOL_CATEGORIES.map((category) => {
          const isActive = category.id === activeCategory.id;
          return (
            <button
              key={category.id}
              type="button"
              onClick={() => setActiveCategoryId(category.id)}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors truncate ${
                isActive
                  ? 'bg-zinc-800 text-white shadow-sm'
                  : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900'
              }`}
            >
              {category.label}
            </button>
          );
        })}
      </div>

      {activeCategory.paidKeyOnly && (
        <p className="text-xs text-amber-300/90 bg-amber-950/30 border border-amber-900/60 rounded-lg px-3 py-2">
          Image generation tools require a billing-enabled Gemini API key in Settings &gt; Secrets.
        </p>
      )}

      <div className="grid grid-cols-2 gap-2">
        {toolsInCategory.map(({ id, label, icon: Icon }) => {
          const isSelected = selectedType === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onChange(id)}
              className={`relative p-3 rounded-xl border text-left flex items-center gap-2.5 transition-all duration-150 ${
                isSelected
                  ? 'bg-indigo-600/20 border-indigo-400 text-white shadow-sm'
                  : 'bg-zinc-900/70 border-zinc-800 hover:border-zinc-600 hover:bg-zinc-900 text-zinc-300 hover:text-white'
              }`}
              aria-pressed={isSelected}
              title={label}
            >
              <Icon
                className={`w-5 h-5 shrink-0 ${
                  isSelected ? 'text-indigo-300' : 'text-zinc-400'
                }`}
              />
              <span className="text-xs font-medium leading-tight line-clamp-2">
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default InputSelector;
