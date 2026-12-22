
import React, { useCallback, useState } from 'react';
import { ReelsCreatorFormData } from '../../types';
import { REELS_TEMPLATE_OPTIONS } from '../../constants';
import { ChevronDownIcon, UploadIcon, PhotoIcon, TrashIcon } from '../icons';

interface ReelsCreatorFormProps {
  data: ReelsCreatorFormData;
  onChange: (data: ReelsCreatorFormData) => void;
}

const ReelsCreatorForm: React.FC<ReelsCreatorFormProps> = ({ data, onChange }) => {
  const [dragOver, setDragOver] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const handleChange = <K extends keyof ReelsCreatorFormData>(key: K, value: ReelsCreatorFormData[K]) => {
    onChange({ ...data, [key]: value });
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      handleChange('logoFile', event.target.files[0]);
    }
  };

  const handleDrop = useCallback((event: React.DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    event.stopPropagation();
    setDragOver(false);
    if (event.dataTransfer.files && event.dataTransfer.files[0]) {
      if (event.dataTransfer.files[0].type.startsWith('image/')) {
        handleChange('logoFile', event.dataTransfer.files[0]);
      } else {
        setUploadError("Please upload a valid image file.");
      }
      event.dataTransfer.clearData();
    }
  }, [onChange]);

  const removeFile = () => {
    handleChange('logoFile', null);
  };

  return (
    <div className="space-y-4">
      {uploadError && (
        <p className="text-xs text-rose-300 bg-rose-950/50 border border-rose-900 px-3 py-2 rounded-lg">{uploadError}</p>
      )}
      <div>
        <label htmlFor="reel-script" className="block text-sm font-medium text-zinc-200 mb-1">Reel Script</label>
        <textarea
          id="reel-script"
          rows={6}
          value={data.script}
          onChange={(e) => handleChange('script', e.target.value)}
          placeholder="e.g., [scene] A person unboxes a new phone. [scene] Close up on the screen turning on. [scene] Person smiles, showing off the phone."
          className="w-full bg-zinc-950 border border-zinc-700 text-white py-2 px-3 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
        />
        <p className="mt-1 text-xs text-zinc-400">Use [scene] tags to suggest cuts. AI will interpret the script to create a video.</p>
      </div>

      <div>
        <label htmlFor="reel-template" className="block text-sm font-medium text-zinc-200 mb-1">Reel Template</label>
        <div className="relative">
          <select
            id="reel-template"
            value={data.template}
            onChange={(e) => handleChange('template', e.target.value)}
            className="w-full bg-zinc-950 border border-zinc-700 text-white py-2 px-3 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 appearance-none"
          >
            {REELS_TEMPLATE_OPTIONS.map(opt => <option key={opt} value={opt}>{opt}</option>)}
          </select>
          <ChevronDownIcon className="w-5 h-5 text-zinc-400 absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none" />
        </div>
      </div>
      
      <div>
        <label htmlFor="brandColors" className="block text-sm font-medium text-zinc-200 mb-1">Brand Colors (Optional)</label>
        <input
          type="text"
          id="brandColors"
          value={data.brandColors || ''}
          onChange={(e) => handleChange('brandColors', e.target.value)}
          placeholder="e.g., #FF5733, #33AFFF"
          className="w-full bg-zinc-950 border border-zinc-700 text-white py-2 px-3 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-zinc-200 mb-1">Logo/Watermark (Optional)</label>
        <label
          htmlFor="logo-upload"
          onDrop={handleDrop}
          onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          className={`flex flex-col items-center justify-center w-full h-28 border-2 border-dashed rounded-lg cursor-pointer transition-colors
                        ${dragOver ? 'border-indigo-500 bg-indigo-950/40' : 'border-zinc-700 hover:border-zinc-700 bg-zinc-950 hover:bg-zinc-800/80'}`}
        >
          <UploadIcon className={`w-6 h-6 mb-1 ${dragOver ? 'text-indigo-400' : 'text-zinc-400'}`} />
          <p className={`text-xs ${dragOver ? 'text-indigo-300' : 'text-zinc-300'}`}>Upload Logo</p>
          <input id="logo-upload" type="file" accept="image/png" className="hidden" onChange={handleFileChange} />
        </label>
        {data.logoFile && (
          <div className="mt-1.5 p-1 bg-zinc-950/70 rounded-md text-xs">
            <div className="flex items-center space-x-1.5">
              <PhotoIcon className="w-4 h-4 text-indigo-300 flex-shrink-0" />
              <p className="text-indigo-300 truncate flex-grow" title={data.logoFile.name}>{data.logoFile.name}</p>
              <button onClick={removeFile} className="text-red-400 hover:text-red-300 p-0.5" title="Remove logo"><TrashIcon className="w-3.5 h-3.5" /></button>
            </div>
          </div>
        )}
      </div>

       <div className="flex items-center">
        <input
          id="addCaptions"
          type="checkbox"
          checked={data.addCaptions}
          onChange={(e) => handleChange('addCaptions', e.target.checked)}
          className="h-4 w-4 text-indigo-500 border-zinc-700 rounded bg-zinc-950 focus:ring-indigo-500 focus:ring-offset-zinc-900"
        />
        <label htmlFor="addCaptions" className="ml-2 text-sm text-zinc-300">
          Automatically Add Captions
        </label>
      </div>
    </div>
  );
};

export default ReelsCreatorForm;
