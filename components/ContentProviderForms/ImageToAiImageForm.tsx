
import React, { useCallback, useState } from 'react';
import { ImageToAiImageFormData } from '../../types';
import { UploadIcon, PhotoIcon, TrashIcon, ChevronDownIcon } from '../icons'; 
import { ASPECT_RATIO_OPTIONS_IMAGEN, IMAGE_STYLE_PRESET_OPTIONS, NUM_VARIATIONS_OPTIONS_IMAGEN } from '../../constants';


interface ImageToAiImageFormProps {
  data: ImageToAiImageFormData;
  onChange: (data: ImageToAiImageFormData) => void;
}

const ImageToAiImageForm: React.FC<ImageToAiImageFormProps> = ({ data, onChange }) => {
  const [dragOver, setDragOver] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const handleChange = <K extends keyof ImageToAiImageFormData>(key: K, value: ImageToAiImageFormData[K]) => {
    onChange({ ...data, [key]: value });
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      onChange({ ...data, inputImageFile: event.target.files[0] });
    }
  };

  const handleDrop = useCallback((event: React.DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    event.stopPropagation();
    setDragOver(false);
    if (event.dataTransfer.files && event.dataTransfer.files[0]) {
      if (event.dataTransfer.files[0].type.startsWith('image/')) {
        onChange({ ...data, inputImageFile: event.dataTransfer.files[0] });
      } else {
        setUploadError("Please upload a valid image file.");
      }
      event.dataTransfer.clearData();
    }
  }, [data, onChange]);

  const handleDragOver = useCallback((event: React.DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    event.stopPropagation();
    setDragOver(true);
  }, []);

  const handleDragLeave = useCallback((event: React.DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    event.stopPropagation();
    setDragOver(false);
  }, []);

  const removeImage = () => {
    onChange({ ...data, inputImageFile: null });
  };

  return (
    <div className="space-y-4">
      {uploadError && (
        <p className="text-xs text-rose-300 bg-rose-950/50 border border-rose-900 px-3 py-2 rounded-lg">{uploadError}</p>
      )}
      <div>
        <label htmlFor="ai-image-prompt" className="block text-sm font-medium text-zinc-200 mb-1">
          Describe the Image You Want AI to Generate (Prompt)
        </label>
        <textarea
          id="ai-image-prompt"
          rows={3}
          value={data.prompt}
          onChange={(e) => handleChange('prompt', e.target.value)}
          placeholder="e.g., A futuristic cityscape at sunset, neon lights, flying cars."
          className="w-full bg-zinc-950 border border-zinc-700 text-white py-2 px-3 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
          required
        />
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label htmlFor="ai-image-style-preset" className="block text-sm font-medium text-zinc-200 mb-1">Style Preset</label>
          <div className="relative">
            <select
              id="ai-image-style-preset"
              value={data.stylePreset || IMAGE_STYLE_PRESET_OPTIONS[0]}
              onChange={(e) => handleChange('stylePreset', e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-700 text-white py-2 px-3 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 appearance-none"
            >
              {IMAGE_STYLE_PRESET_OPTIONS.map(opt => <option key={opt} value={opt}>{opt}</option>)}
            </select>
            <ChevronDownIcon className="w-5 h-5 text-zinc-400 absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none" />
          </div>
        </div>
        <div>
            <label htmlFor="ai-image-aspect-ratio" className="block text-sm font-medium text-zinc-200 mb-1">Aspect Ratio</label>
            <div className="relative">
                <select
                id="ai-image-aspect-ratio"
                value={data.aspectRatio || ASPECT_RATIO_OPTIONS_IMAGEN[0].id}
                onChange={(e) => handleChange('aspectRatio', e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-700 text-white py-2 px-3 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 appearance-none"
                >
                {ASPECT_RATIO_OPTIONS_IMAGEN.map(opt => <option key={opt.id} value={opt.id}>{opt.label}</option>)}
                </select>
                <ChevronDownIcon className="w-5 h-5 text-zinc-400 absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none" />
            </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
            <label htmlFor="ai-image-seed" className="block text-sm font-medium text-zinc-200 mb-1">Seed (Optional)</label>
            <input
                id="ai-image-seed"
                type="number"
                value={data.seed || ''}
                onChange={(e) => handleChange('seed', e.target.value ? parseInt(e.target.value, 10) : undefined)}
                placeholder="e.g., 12345"
                className="w-full bg-zinc-950 border border-zinc-700 text-white py-2 px-3 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
            />
        </div>
        <div>
            <label htmlFor="ai-image-num-variations" className="block text-sm font-medium text-zinc-200 mb-1">Number of Images</label>
            <div className="relative">
                <select
                id="ai-image-num-variations"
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


      <div>
        <label className="block text-sm font-medium text-zinc-200 mb-1">Upload Reference Image (Optional)</label>
        <label
          htmlFor="reference-image-upload"
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          className={`flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-lg cursor-pointer transition-colors
                        ${dragOver ? 'border-indigo-500 bg-indigo-950/40' : 'border-zinc-700 hover:border-zinc-700 bg-zinc-950 hover:bg-zinc-800/80'}`}
        >
          <UploadIcon className={`w-8 h-8 mb-2 ${dragOver ? 'text-indigo-400' : 'text-zinc-400'}`} />
          <p className={`text-sm ${dragOver ? 'text-indigo-300' : 'text-zinc-300'}`}>
            <span className="font-semibold">Click to upload</span> or drag & drop
          </p>
          <p className="text-xs text-zinc-400">PNG, JPG (as visual reference for your prompt)</p>
          <input id="reference-image-upload" type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
        </label>
        {data.inputImageFile && (
          <div className="mt-2 p-2 bg-zinc-950/70 rounded-md">
            <h4 className="text-xs font-medium text-zinc-200 mb-1">Reference Image:</h4>
            <div className="flex items-center space-x-2">
              <PhotoIcon className="w-5 h-5 text-indigo-300" />
              <p className="text-sm text-indigo-300 truncate flex-grow">{data.inputImageFile.name}</p>
              <button
                onClick={removeImage}
                className="text-red-400 hover:text-red-300 p-0.5 rounded-full"
                title="Remove reference image"
              >
                <TrashIcon className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
        <p className="mt-1 text-xs text-zinc-400">Reference image is for your guidance. AI generates based on prompts and settings.</p>
      </div>
    </div>
  );
};

export default ImageToAiImageForm;
