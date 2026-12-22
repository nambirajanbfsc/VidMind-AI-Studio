import React, { useCallback, useState } from 'react';
import { AvengersAvatarFormData } from '../../types';
import { 
    AVATAR_GENDER_OPTIONS, 
    SUPERHERO_STYLE_OPTIONS, 
    AVATAR_POSE_OPTIONS, 
    AVATAR_BACKGROUND_OPTIONS 
} from '../../constants';
import { UploadIcon, PhotoIcon, TrashIcon, ChevronDownIcon } from '../icons';

interface AvengersAvatarFormProps {
  data: AvengersAvatarFormData;
  onChange: (data: AvengersAvatarFormData) => void;
}

const AvengersAvatarForm: React.FC<AvengersAvatarFormProps> = ({ data, onChange }) => {
  const [dragOver, setDragOver] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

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
        setUploadError("Please upload a valid image file (PNG, JPG, etc.).");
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

  const handleChange = <K extends keyof AvengersAvatarFormData>(key: K, value: AvengersAvatarFormData[K]) => {
    onChange({ ...data, [key]: value });
  };

  return (
    <div className="space-y-4">
      {uploadError && (
        <p className="text-xs text-rose-300 bg-rose-950/50 border border-rose-900 px-3 py-2 rounded-lg">{uploadError}</p>
      )}
      <div>
        <label className="block text-sm font-medium text-zinc-200 mb-1">Upload Face Photo (Required)</label>
        <label
          htmlFor="avengers-avatar-image-upload"
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          className={`flex flex-col items-center justify-center w-full h-40 border-2 border-dashed rounded-lg cursor-pointer transition-colors
                        ${dragOver ? 'border-indigo-500 bg-indigo-950/40' : 'border-zinc-700 hover:border-zinc-700 bg-zinc-950 hover:bg-zinc-800/80'}`}
        >
          <UploadIcon className={`w-10 h-10 mb-2 ${dragOver ? 'text-indigo-400' : 'text-zinc-400'}`} />
          <p className={`text-sm ${dragOver ? 'text-indigo-300' : 'text-zinc-300'}`}>
            <span className="font-semibold">Click to upload image</span> or drag & drop
          </p>
          <p className="text-xs text-zinc-400">Clear, front-facing photo (PNG, JPG)</p>
          <input id="avengers-avatar-image-upload" type="file" accept="image/png, image/jpeg, image/jpg" className="hidden" onChange={handleFileChange} />
        </label>
        {data.inputImageFile && (
          <div className="mt-2 p-2 bg-zinc-950/70 rounded-md">
            <h4 className="text-xs font-medium text-zinc-200 mb-1">Selected Photo:</h4>
            <div className="flex items-center space-x-2">
              <PhotoIcon className="w-5 h-5 text-indigo-300" />
              <p className="text-sm text-indigo-300 truncate flex-grow">{data.inputImageFile.name}</p>
              <button
                onClick={removeImage}
                className="text-red-400 hover:text-red-300 p-0.5 rounded-full"
                title="Remove image"
                aria-label="Remove uploaded image"
              >
                <TrashIcon className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label htmlFor="avatar-gender" className="block text-sm font-medium text-zinc-200 mb-1">Superhero Gender</label>
          <div className="relative">
            <select
              id="avatar-gender"
              value={data.gender}
              onChange={(e) => handleChange('gender', e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-700 text-white py-2 px-3 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 appearance-none"
            >
              {AVATAR_GENDER_OPTIONS.map(opt => <option key={opt} value={opt}>{opt}</option>)}
            </select>
            <ChevronDownIcon className="w-5 h-5 text-zinc-400 absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none" />
          </div>
        </div>
        <div>
          <label htmlFor="superheroStyle" className="block text-sm font-medium text-zinc-200 mb-1">Superhero Style</label>
          <div className="relative">
            <select
              id="superheroStyle"
              value={data.superheroStyle}
              onChange={(e) => handleChange('superheroStyle', e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-700 text-white py-2 px-3 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 appearance-none"
            >
              {SUPERHERO_STYLE_OPTIONS.map(opt => <option key={opt} value={opt}>{opt}</option>)}
            </select>
            <ChevronDownIcon className="w-5 h-5 text-zinc-400 absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none" />
          </div>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label htmlFor="avatar-pose" className="block text-sm font-medium text-zinc-200 mb-1">Pose (Optional)</label>
          <div className="relative">
            <select
              id="avatar-pose"
              value={data.pose || AVATAR_POSE_OPTIONS[0]}
              onChange={(e) => handleChange('pose', e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-700 text-white py-2 px-3 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 appearance-none"
            >
              {AVATAR_POSE_OPTIONS.map(opt => <option key={opt} value={opt}>{opt}</option>)}
            </select>
            <ChevronDownIcon className="w-5 h-5 text-zinc-400 absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none" />
          </div>
        </div>
        <div>
          <label htmlFor="avatar-background" className="block text-sm font-medium text-zinc-200 mb-1">Background (Optional)</label>
          <div className="relative">
            <select
              id="avatar-background"
              value={data.background || AVATAR_BACKGROUND_OPTIONS[0]}
              onChange={(e) => handleChange('background', e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-700 text-white py-2 px-3 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 appearance-none"
            >
              {AVATAR_BACKGROUND_OPTIONS.map(opt => <option key={opt} value={opt}>{opt}</option>)}
            </select>
            <ChevronDownIcon className="w-5 h-5 text-zinc-400 absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none" />
          </div>
        </div>
      </div>
      <p className="mt-1 text-xs text-zinc-400">AI will transform the person into an Avengers-style superhero, maintaining facial likeness while upgrading outfit and surroundings.</p>
    </div>
  );
};

export default AvengersAvatarForm;