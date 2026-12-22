
import React from 'react';
import { TextToImageFormData } from '../../types';
import { ChevronDownIcon } from '../icons';
import { ASPECT_RATIO_OPTIONS_IMAGEN, IMAGE_STYLE_PRESET_OPTIONS, NUM_VARIATIONS_OPTIONS_IMAGEN } from '../../constants';

interface TextToImageFormProps {
  data: TextToImageFormData;
  onChange: (data: TextToImageFormData) => void;
}

const TextToImageForm: React.FC<TextToImageFormProps> = ({ data, onChange }) => {

  const handleChange = <K extends keyof TextToImageFormData>(key: K, value: TextToImageFormData[K]) => {
    onChange({ ...data, [key]: value });
  };

  return (
    <div className="space-y-4">
      <div>
        <label htmlFor="ai-image-prompt" className="block text-sm font-medium text-gray-200 mb-1">
          Describe the Image You Want AI to Generate (Prompt)
        </label>
        <textarea
          id="ai-image-prompt"
          rows={4}
          value={data.prompt}
          onChange={(e) => handleChange('prompt', e.target.value)}
          placeholder="e.g., A futuristic cityscape at sunset, neon lights, flying cars."
          className="w-full bg-violet-700 border border-violet-600 text-white py-2 px-3 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-pink-500"
          required
        />
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label htmlFor="ai-image-style-preset" className="block text-sm font-medium text-gray-200 mb-1">Style Preset</label>
          <div className="relative">
            <select
              id="ai-image-style-preset"
              value={data.stylePreset || IMAGE_STYLE_PRESET_OPTIONS[0]}
              onChange={(e) => handleChange('stylePreset', e.target.value)}
              className="w-full bg-violet-700 border border-violet-600 text-white py-2 px-3 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-pink-500 appearance-none"
            >
              {IMAGE_STYLE_PRESET_OPTIONS.map(opt => <option key={opt} value={opt}>{opt}</option>)}
            </select>
            <ChevronDownIcon className="w-5 h-5 text-gray-400 absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none" />
          </div>
        </div>
        <div>
            <label htmlFor="ai-image-aspect-ratio" className="block text-sm font-medium text-gray-200 mb-1">Aspect Ratio</label>
            <div className="relative">
                <select
                id="ai-image-aspect-ratio"
                value={data.aspectRatio || ASPECT_RATIO_OPTIONS_IMAGEN[0].id}
                onChange={(e) => handleChange('aspectRatio', e.target.value)}
                className="w-full bg-violet-700 border border-violet-600 text-white py-2 px-3 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-pink-500 appearance-none"
                >
                {ASPECT_RATIO_OPTIONS_IMAGEN.map(opt => <option key={opt.id} value={opt.id}>{opt.label}</option>)}
                </select>
                <ChevronDownIcon className="w-5 h-5 text-gray-400 absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none" />
            </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
            <label htmlFor="ai-image-seed" className="block text-sm font-medium text-gray-200 mb-1">Seed (Optional)</label>
            <input
                id="ai-image-seed"
                type="number"
                value={data.seed || ''}
                onChange={(e) => handleChange('seed', e.target.value ? parseInt(e.target.value, 10) : undefined)}
                placeholder="e.g., 12345"
                className="w-full bg-violet-700 border border-violet-600 text-white py-2 px-3 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-pink-500 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
            />
        </div>
        <div>
            <label htmlFor="ai-image-num-variations" className="block text-sm font-medium text-gray-200 mb-1">Number of Images</label>
            <div className="relative">
                <select
                id="ai-image-num-variations"
                value={data.numVariations || NUM_VARIATIONS_OPTIONS_IMAGEN[0].value}
                onChange={(e) => handleChange('numVariations', parseInt(e.target.value, 10))}
                className="w-full bg-violet-700 border border-violet-600 text-white py-2 px-3 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-pink-500 appearance-none"
                >
                {NUM_VARIATIONS_OPTIONS_IMAGEN.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
                </select>
                <ChevronDownIcon className="w-5 h-5 text-gray-400 absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none" />
            </div>
        </div>
      </div>
      <p className="mt-1 text-xs text-gray-400">The AI will generate an image based on your text prompt and style settings.</p>
    </div>
  );
};

export default TextToImageForm;
