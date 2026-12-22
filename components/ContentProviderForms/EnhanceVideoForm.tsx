
import React, { useCallback, useState } from 'react';
import { EnhanceVideoFormData } from '../../types';
import { UploadIcon } from '../icons';

interface EnhanceVideoFormProps {
  data: EnhanceVideoFormData;
  onChange: (data: EnhanceVideoFormData) => void;
}

const EnhanceVideoForm: React.FC<EnhanceVideoFormProps> = ({ data, onChange }) => {
  const [dragOver, setDragOver] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      onChange({ videoFile: event.target.files[0] });
    }
  };

  const handleDrop = useCallback((event: React.DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    event.stopPropagation();
    setDragOver(false);
    if (event.dataTransfer.files && event.dataTransfer.files[0]) {
      if (event.dataTransfer.files[0].type.startsWith('video/')) {
        onChange({ videoFile: event.dataTransfer.files[0] });
      } else {
        setUploadError("Please upload a valid video file.");
      }
      event.dataTransfer.clearData();
    }
  }, [onChange]);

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

  return (
    <div className="space-y-4">
      {uploadError && (
        <p className="text-xs text-rose-300 bg-rose-950/50 border border-rose-900 px-3 py-2 rounded-lg">{uploadError}</p>
      )}
      <label
        htmlFor="video-upload"
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        className={`flex flex-col items-center justify-center w-full h-48 border-2 border-dashed rounded-lg cursor-pointer transition-colors
                    ${dragOver ? 'border-indigo-500 bg-indigo-950/40' : 'border-zinc-700 hover:border-zinc-700 bg-zinc-950 hover:bg-zinc-800/80'}`}
      >
        <UploadIcon className={`w-10 h-10 mb-3 ${dragOver ? 'text-indigo-400' : 'text-zinc-400'}`} />
        <p className={`mb-2 text-sm ${dragOver ? 'text-indigo-300' : 'text-zinc-300'}`}>
          <span className="font-semibold">Click to upload video</span> or drag and drop
        </p>
        <p className="text-xs text-zinc-400">MP4, MOV, AVI up to 100MB</p>
        <input id="video-upload" type="file" accept="video/*" className="hidden" onChange={handleFileChange} />
      </label>
      
      {data.videoFile && (
        <div>
          <h4 className="text-sm font-medium text-zinc-200 mb-1">Selected Video:</h4>
          <p className="text-sm text-indigo-300 bg-zinc-950/70 p-2 rounded-md truncate">{data.videoFile.name}</p>
        </div>
      )}
      <p className="mt-1 text-xs text-zinc-400">Videos up to 18 MB are analyzed directly by Gemini for scene, pacing, color, and audio enhancement recommendations.</p>
    </div>
  );
};

export default EnhanceVideoForm;