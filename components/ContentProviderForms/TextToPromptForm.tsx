import React from 'react';
import { TextToPromptFormData } from '../../types';
import { LANGUAGE_OPTIONS } from '../../constants';
import { ChevronDownIcon } from '../icons';

interface TextToPromptFormProps {
  data: TextToPromptFormData;
  onChange: (data: TextToPromptFormData) => void;
}

const TextToPromptForm: React.FC<TextToPromptFormProps> = ({ data, onChange }) => {
  const handleChange = <K extends keyof TextToPromptFormData>(key: K, value: TextToPromptFormData[K]) => {
    onChange({ ...data, [key]: value });
  };

  return (
    <div className="space-y-4">
      <div>
        <label htmlFor="inputText" className="block text-sm font-medium text-zinc-200 mb-1">Your Text</label>
        <textarea
          id="inputText"
          rows={6}
          value={data.inputText}
          onChange={(e) => handleChange('inputText', e.target.value)}
          placeholder="Enter any text here (e.g., an idea, a paragraph, a full script snippet). The AI will convert this into an optimized prompt."
          className="w-full bg-zinc-950 border border-zinc-700 text-white py-2 px-3 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
        />
      </div>
      
      <div>
        <label htmlFor="targetPromptLanguage" className="block text-sm font-medium text-zinc-200 mb-1">Target Prompt Language</label>
        <div className="relative">
          <select
            id="targetPromptLanguage"
            value={data.targetPromptLanguage}
            onChange={(e) => handleChange('targetPromptLanguage', e.target.value)}
            className="w-full bg-zinc-950 border border-zinc-700 text-white py-2 px-3 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 appearance-none"
          >
            {LANGUAGE_OPTIONS.map(opt => <option key={opt} value={opt}>{opt}</option>)}
          </select>
          <ChevronDownIcon className="w-5 h-5 text-zinc-400 absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none" />
        </div>
      </div>
      <p className="mt-1 text-xs text-zinc-400">The AI will generate a concise and effective prompt in your chosen language, suitable for other AI tools.</p>
    </div>
  );
};

export default TextToPromptForm;