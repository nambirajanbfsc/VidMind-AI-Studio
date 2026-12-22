import React from 'react';
import { ContentAnalyzerFormData } from '../../types';
import { ANALYSIS_TYPE_OPTIONS } from '../../constants';
import { ChevronDownIcon } from '../icons';

interface ContentAnalyzerFormProps {
  data: ContentAnalyzerFormData;
  onChange: (data: ContentAnalyzerFormData) => void;
}

const ContentAnalyzerForm: React.FC<ContentAnalyzerFormProps> = ({ data, onChange }) => {
  const handleChange = <K extends keyof ContentAnalyzerFormData>(key: K, value: ContentAnalyzerFormData[K]) => {
    onChange({ ...data, [key]: value });
  };

  return (
    <div className="space-y-4">
      <div>
        <label htmlFor="analyzer-text" className="block text-sm font-medium text-zinc-200 mb-1">
          Text to Analyze
        </label>
        <textarea
          id="analyzer-text"
          rows={8}
          value={data.textToAnalyze}
          onChange={(e) => handleChange('textToAnalyze', e.target.value)}
          placeholder="Paste the content you want the AI to analyze here (e.g., script, article, marketing copy)..."
          className="w-full bg-zinc-950 border border-zinc-700 text-white py-2 px-3 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
          required
        />
      </div>
      <div>
        <label htmlFor="analyzer-type" className="block text-sm font-medium text-zinc-200 mb-1">
          Type of Analysis
        </label>
        <div className="relative">
          <select
            id="analyzer-type"
            value={data.analysisType}
            onChange={(e) => handleChange('analysisType', e.target.value)}
            className="w-full bg-zinc-950 border border-zinc-700 text-white py-2 px-3 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 appearance-none"
          >
            {ANALYSIS_TYPE_OPTIONS.map(opt => <option key={opt} value={opt}>{opt}</option>)}
          </select>
          <ChevronDownIcon className="w-5 h-5 text-zinc-400 absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none" />
        </div>
      </div>
      <div>
        <label htmlFor="analyzer-instructions" className="block text-sm font-medium text-zinc-200 mb-1">
          Specific Instructions (Optional)
        </label>
        <textarea
          id="analyzer-instructions"
          rows={3}
          value={data.specificInstructions || ''}
          onChange={(e) => handleChange('specificInstructions', e.target.value)}
          placeholder="e.g., Focus on improving engagement for a young audience. Ensure the tone is humorous."
          className="w-full bg-zinc-950 border border-zinc-700 text-white py-2 px-3 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
        />
      </div>
      <p className="mt-1 text-xs text-zinc-400">The AI will provide a detailed analysis and recommendations based on your selections.</p>
    </div>
  );
};

export default ContentAnalyzerForm;
