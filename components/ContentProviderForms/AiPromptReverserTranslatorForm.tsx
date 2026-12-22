import React, { useCallback, useState } from 'react';
import { AiPromptReverserTranslatorFormData } from '../../types';
import { INDIAN_LANGUAGE_OPTIONS } from '../../constants';
import { UploadIcon, PhotoIcon, TrashIcon, ChevronDownIcon } from '../icons';

interface AiPromptReverserTranslatorFormProps {
  data: AiPromptReverserTranslatorFormData;
  onChange: (data: AiPromptReverserTranslatorFormData) => void;
}

const AiPromptReverserTranslatorForm: React.FC<AiPromptReverserTranslatorFormProps> = ({ data, onChange }) => {
  const [dragOver, setDragOver] = useState(false);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      onChange({ ...data, imageFile: event.target.files[0] });
    }
  };

  const handleDrop = useCallback((event: React.DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    event.stopPropagation();
    setDragOver(false);
    if (event.dataTransfer.files && event.dataTransfer.files[0]) {
      if (event.dataTransfer.files[0].type.startsWith('image/')) {
        onChange({ ...data, imageFile: event.dataTransfer.files[0] });
      } else {
        alert("Please upload a valid image file.");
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
    onChange({ ...data, imageFile: null });
  };

  const handleChange = <K extends keyof AiPromptReverserTranslatorFormData>(key: K, value: AiPromptReverserTranslatorFormData[K]) => {
    onChange({ ...data, [key]: value });
  };

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-200 mb-1">Upload AI-Generated Image (Required)</label>
        <label
          htmlFor="ai-prompt-reverser-image-upload"
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          className={`flex flex-col items-center justify-center w-full h-40 border-2 border-dashed rounded-lg cursor-pointer transition-colors
                        ${dragOver ? 'border-pink-500 bg-pink-900/30' : 'border-violet-600 hover:border-violet-500 bg-violet-700 hover:bg-violet-600/70'}`}
        >
          <UploadIcon className={`w-10 h-10 mb-2 ${dragOver ? 'text-pink-400' : 'text-gray-400'}`} />
          <p className={`text-sm ${dragOver ? 'text-pink-300' : 'text-gray-300'}`}>
            <span className="font-semibold">Click to upload image</span> or drag & drop
          </p>
          <p className="text-xs text-gray-400">PNG, JPG, GIF etc.</p>
          <input id="ai-prompt-reverser-image-upload" type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
        </label>
        {data.imageFile && (
          <div className="mt-2 p-2 bg-violet-700/50 rounded-md">
            <h4 className="text-xs font-medium text-gray-200 mb-1">Selected Image:</h4>
            <div className="flex items-center space-x-2">
              <PhotoIcon className="w-5 h-5 text-pink-300" />
              <p className="text-sm text-pink-300 truncate flex-grow">{data.imageFile.name}</p>
              <button
                onClick={removeImage}
                className="text-red-400 hover:text-red-300 p-0.5 rounded-full"
                title="Remove image"
              >
                <TrashIcon className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
      <div>
        <label htmlFor="targetIndianLanguage" className="block text-sm font-medium text-gray-200 mb-1">Target Indian Language for Translation</label>
        <div className="relative">
          <select
            id="targetIndianLanguage"
            value={data.targetIndianLanguage}
            onChange={(e) => handleChange('targetIndianLanguage', e.target.value)}
            className="w-full bg-violet-700 border border-violet-600 text-white py-2 px-3 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-pink-500 appearance-none"
          >
            {INDIAN_LANGUAGE_OPTIONS.map(opt => <option key={opt} value={opt}>{opt}</option>)}
          </select>
          <ChevronDownIcon className="w-5 h-5 text-gray-400 absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none" />
        </div>
      </div>
      <p className="mt-1 text-xs text-gray-400">The AI will analyze the image, deduce the original English prompt, and translate it to your chosen Indian language.</p>
    </div>
  );
};

export default AiPromptReverserTranslatorForm;