
import React from 'react';
import { IdeaToScriptFormData } from '../../types';
import { TONE_OPTIONS, LANGUAGE_OPTIONS, DURATION_OPTIONS } from '../../constants';
import { ChevronDownIcon } from '../icons';

interface IdeaToScriptFormProps {
  data: IdeaToScriptFormData;
  onChange: (data: IdeaToScriptFormData) => void;
}

const STARTER_IDEAS = [
  { label: 'Product Launch', text: 'A punchy 60-second launch film introducing a pocket solar charger for travelers.' },
  { label: 'How-To Tutorial', text: 'A beginner-friendly walkthrough showing 5 simple smartphone lighting tricks for studio-quality videos.' },
  { label: 'Brand Story', text: 'An inspiring short documentary about a neighborhood bakery turning family recipes into a thriving community hub.' },
];

const IdeaToScriptForm: React.FC<IdeaToScriptFormProps> = ({ data, onChange }) => {
  const handleChange = <K extends keyof IdeaToScriptFormData,>(key: K, value: IdeaToScriptFormData[K]) => {
    onChange({ ...data, [key]: value });
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-1.5">
        {STARTER_IDEAS.map((starter) => (
          <button
            key={starter.label}
            type="button"
            onClick={() => handleChange('idea', starter.text)}
            className="text-[11px] bg-zinc-950 hover:bg-zinc-800 border border-zinc-700 hover:border-indigo-500/70 text-zinc-300 px-2.5 py-1 rounded-md transition-colors"
          >
            {starter.label}
          </button>
        ))}
      </div>
      <div>
        <label htmlFor="idea" className="block text-sm font-medium text-zinc-200 mb-1">Your Idea</label>
        <textarea
          id="idea"
          rows={4}
          value={data.idea}
          onChange={(e) => handleChange('idea', e.target.value)}
          placeholder="e.g., A short film about a robot learning to paint"
          className="w-full bg-zinc-950 border border-zinc-700 text-white py-2 px-3 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
        />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label htmlFor="tone" className="block text-sm font-medium text-zinc-200 mb-1">Tone</label>
           <div className="relative">
            <select
              id="tone"
              value={data.tone}
              onChange={(e) => handleChange('tone', e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-700 text-white py-2 px-3 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 appearance-none"
            >
              {TONE_OPTIONS.map(opt => <option key={opt} value={opt}>{opt}</option>)}
            </select>
            <ChevronDownIcon className="w-5 h-5 text-zinc-400 absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none" />
          </div>
        </div>
        <div>
          <label htmlFor="language" className="block text-sm font-medium text-zinc-200 mb-1">Language</label>
          <div className="relative">
            <select
              id="language"
              value={data.language}
              onChange={(e) => handleChange('language', e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-700 text-white py-2 px-3 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 appearance-none"
            >
              {LANGUAGE_OPTIONS.map(opt => <option key={opt} value={opt}>{opt}</option>)}
            </select>
            <ChevronDownIcon className="w-5 h-5 text-zinc-400 absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none" />
          </div>
        </div>
      </div>
      <div>
        <label htmlFor="duration" className="block text-sm font-medium text-zinc-200 mb-1">Approx. Duration</label>
        <div className="relative">
            <select
            id="duration"
            value={data.duration}
            onChange={(e) => handleChange('duration', parseInt(e.target.value, 10))}
            className="w-full bg-zinc-950 border border-zinc-700 text-white py-2 px-3 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 appearance-none"
            >
            {DURATION_OPTIONS.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
            </select>
            <ChevronDownIcon className="w-5 h-5 text-zinc-400 absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none" />
        </div>
      </div>
    </div>
  );
};

export default IdeaToScriptForm;