
import React from 'react';
import { PixelArtGeneratorFormData } from '../../types';
import { 
    PIXEL_ART_RESOLUTION_OPTIONS, 
    PIXEL_ART_STYLE_OPTIONS,
    NUM_VARIATIONS_OPTIONS_IMAGEN
} from '../../constants';
import { ChevronDownIcon } from '../icons';

interface PixelArtGeneratorFormProps {
  data: PixelArtGeneratorFormData;
  onChange: (data: PixelArtGeneratorFormData) => void;
}

const PixelArtGeneratorForm: React.FC<PixelArtGeneratorFormProps> = ({ data, onChange }) => {
  const handleChange = <K extends keyof PixelArtGeneratorFormData>(key: K, value: PixelArtGeneratorFormData[K]) => {
    onChange({ ...data, [key]: value });
  };

  return (
    <div className="space-y-4">
      <div>
        <label htmlFor="pixel-art-prompt" className="block text-sm font-medium text-zinc-200 mb-1">
          Describe Your Pixel Art Vision (Prompt)
        </label>
        <textarea
          id="pixel-art-prompt"
          rows={3}
          value={data.prompt}
          onChange={(e) => handleChange('prompt', e.target.value)}
          placeholder="e.g., A brave knight in shining armor, fantasy setting, vibrant colors."
          className="w-full bg-zinc-950 border border-zinc-700 text-white py-2 px-3 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
          required
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label htmlFor="pixel-art-style" className="block text-sm font-medium text-zinc-200 mb-1">Pixel Art Style</label>
          <div className="relative">
            <select
              id="pixel-art-style"
              value={data.pixelStyle}
              onChange={(e) => handleChange('pixelStyle', e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-700 text-white py-2 px-3 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 appearance-none"
            >
              {PIXEL_ART_STYLE_OPTIONS.map(opt => <option key={opt} value={opt}>{opt}</option>)}
            </select>
            <ChevronDownIcon className="w-5 h-5 text-zinc-400 absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none" />
          </div>
        </div>
        <div>
          <label htmlFor="pixel-art-resolution" className="block text-sm font-medium text-zinc-200 mb-1">Target Resolution (Visual Style)</label>
          <div className="relative">
            <select
              id="pixel-art-resolution"
              value={data.resolution}
              onChange={(e) => handleChange('resolution', e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-700 text-white py-2 px-3 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 appearance-none"
            >
              {PIXEL_ART_RESOLUTION_OPTIONS.map(opt => <option key={opt.id} value={opt.id}>{opt.label}</option>)}
            </select>
            <ChevronDownIcon className="w-5 h-5 text-zinc-400 absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none" />
          </div>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
            <label htmlFor="pixel-art-seed" className="block text-sm font-medium text-zinc-200 mb-1">Seed (Optional)</label>
            <input
                id="pixel-art-seed"
                type="number"
                value={data.seed || ''}
                onChange={(e) => handleChange('seed', e.target.value ? parseInt(e.target.value, 10) : undefined)}
                placeholder="e.g., 12345"
                className="w-full bg-zinc-950 border border-zinc-700 text-white py-2 px-3 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
            />
        </div>
        <div>
            <label htmlFor="pixel-art-num-variations" className="block text-sm font-medium text-zinc-200 mb-1">Number of Images</label>
            <div className="relative">
                <select
                id="pixel-art-num-variations"
                value={data.numVariations || NUM_VARIATIONS_OPTIONS_IMAGEN[0].value}
                onChange={(e) => handleChange('numVariations', parseInt(e.target.value, 10))}
                className="w-full bg-zinc-950 border border-zinc-700 text-white py-2 px-3 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 appearance-none"
                >
                {NUM_VARIATIONS_OPTIONS_IMAGEN.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
                </select>
                <ChevronDownIcon className="w-5 h-5 text-zinc-400 absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none" />
            </div>
        </div>
      </div>
      <p className="mt-1 text-xs text-zinc-400">AI will generate pixel art based on your prompt and style choices. The "resolution" guides the visual complexity and blockiness.</p>
    </div>
  );
};

export default PixelArtGeneratorForm;
