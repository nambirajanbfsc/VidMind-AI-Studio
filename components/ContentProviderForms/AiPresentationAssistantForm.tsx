import React from 'react';
import { AiPresentationAssistantFormData } from '../../types';
import { 
    PRESENTATION_AUDIENCE_OPTIONS, 
    PRESENTATION_STYLE_OPTIONS, 
    NUM_CORE_SLIDES_OPTIONS 
} from '../../constants';
import { ChevronDownIcon } from '../icons';

interface AiPresentationAssistantFormProps {
  data: AiPresentationAssistantFormData;
  onChange: (data: AiPresentationAssistantFormData) => void;
}

const AiPresentationAssistantForm: React.FC<AiPresentationAssistantFormProps> = ({ data, onChange }) => {
  const handleChange = <K extends keyof AiPresentationAssistantFormData>(key: K, value: AiPresentationAssistantFormData[K]) => {
    onChange({ ...data, [key]: value });
  };

  return (
    <div className="space-y-4">
      <div>
        <label htmlFor="presentationTopic" className="block text-sm font-medium text-gray-200 mb-1">Presentation Topic/Title</label>
        <input
          type="text"
          id="presentationTopic"
          value={data.presentationTopic}
          onChange={(e) => handleChange('presentationTopic', e.target.value)}
          placeholder="e.g., The Future of Renewable Energy"
          className="w-full bg-violet-700 border border-violet-600 text-white py-2 px-3 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-pink-500"
          required
        />
      </div>

      <div>
        <label htmlFor="keyThemesOutline" className="block text-sm font-medium text-gray-200 mb-1">Key Themes/Outline</label>
        <textarea
          id="keyThemesOutline"
          rows={4}
          value={data.keyThemesOutline}
          onChange={(e) => handleChange('keyThemesOutline', e.target.value)}
          placeholder="e.g., - Current state of renewables\n- Innovations in solar and wind\n- Challenges and solutions\n- Future outlook and predictions"
          className="w-full bg-violet-700 border border-violet-600 text-white py-2 px-3 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-pink-500"
          required
        />
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label htmlFor="targetAudience" className="block text-sm font-medium text-gray-200 mb-1">Target Audience</label>
          <div className="relative">
            <select
              id="targetAudience"
              value={data.targetAudience}
              onChange={(e) => handleChange('targetAudience', e.target.value)}
              className="w-full bg-violet-700 border border-violet-600 text-white py-2 px-3 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-pink-500 appearance-none"
            >
              {PRESENTATION_AUDIENCE_OPTIONS.map(opt => <option key={opt} value={opt}>{opt}</option>)}
            </select>
            <ChevronDownIcon className="w-5 h-5 text-gray-400 absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none" />
          </div>
        </div>
        <div>
          <label htmlFor="presentationStyle" className="block text-sm font-medium text-gray-200 mb-1">Presentation Style</label>
          <div className="relative">
            <select
              id="presentationStyle"
              value={data.presentationStyle}
              onChange={(e) => handleChange('presentationStyle', e.target.value)}
              className="w-full bg-violet-700 border border-violet-600 text-white py-2 px-3 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-pink-500 appearance-none"
            >
              {PRESENTATION_STYLE_OPTIONS.map(opt => <option key={opt} value={opt}>{opt}</option>)}
            </select>
            <ChevronDownIcon className="w-5 h-5 text-gray-400 absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none" />
          </div>
        </div>
      </div>

      <div>
          <label htmlFor="numCoreSlides" className="block text-sm font-medium text-gray-200 mb-1">Number of Core Slides</label>
          <div className="relative">
            <select
              id="numCoreSlides"
              value={data.numCoreSlides}
              onChange={(e) => handleChange('numCoreSlides', parseInt(e.target.value, 10))}
              className="w-full bg-violet-700 border border-violet-600 text-white py-2 px-3 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-pink-500 appearance-none"
            >
              {NUM_CORE_SLIDES_OPTIONS.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
            </select>
            <ChevronDownIcon className="w-5 h-5 text-gray-400 absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none" />
          </div>
           <p className="mt-1 text-xs text-gray-400">Excludes title and conclusion slides, which will be added automatically.</p>
        </div>
      
      <p className="mt-1 text-xs text-gray-400">AI will generate slide content, visual concepts, and speaker notes for your presentation.</p>
    </div>
  );
};

export default AiPresentationAssistantForm;