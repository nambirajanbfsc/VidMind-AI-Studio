import React, { useCallback, useState } from 'react';
import { VoiceStyleSyncFormData } from '../../types';
import { INDIAN_LANGUAGE_OPTIONS, DEFAULT_VOICE_STYLE_PROMPT, LANGUAGE_OPTIONS } from '../../constants';
import { UploadIcon, MicrophoneIcon, TrashIcon, ChevronDownIcon } from '../icons';

interface VoiceStyleSyncFormProps {
  data: VoiceStyleSyncFormData;
  onChange: (data: VoiceStyleSyncFormData) => void;
}

const VoiceStyleSyncForm: React.FC<VoiceStyleSyncFormProps> = ({ data, onChange }) => {
  const [dragOver, setDragOver] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      onChange({ ...data, voiceSampleFile: event.target.files[0] });
    }
  };

  const handleDrop = useCallback((event: React.DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    event.stopPropagation();
    setDragOver(false);
    if (event.dataTransfer.files && event.dataTransfer.files[0]) {
      if (event.dataTransfer.files[0].type.startsWith('audio/')) {
        onChange({ ...data, voiceSampleFile: event.dataTransfer.files[0] });
      } else {
        setUploadError("Please upload a valid audio file (e.g., MP3, WAV).");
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

  const removeVoiceSample = () => {
    onChange({ ...data, voiceSampleFile: null });
  };

  const handleChange = <K extends keyof VoiceStyleSyncFormData>(key: K, value: VoiceStyleSyncFormData[K]) => {
    onChange({ ...data, [key]: value });
  };

  return (
    <div className="space-y-4">
      {uploadError && (
        <p className="text-xs text-rose-300 bg-rose-950/50 border border-rose-900 px-3 py-2 rounded-lg">{uploadError}</p>
      )}
      <div>
        <label className="block text-sm font-medium text-zinc-200 mb-1">Upload Voice Sample (Optional, Simulated)</label>
        <label
          htmlFor="voice-sample-upload"
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          className={`flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-lg cursor-pointer transition-colors
                        ${dragOver ? 'border-indigo-500 bg-indigo-950/40' : 'border-zinc-700 hover:border-zinc-700 bg-zinc-950 hover:bg-zinc-800/80'}`}
        >
          <UploadIcon className={`w-8 h-8 mb-2 ${dragOver ? 'text-indigo-400' : 'text-zinc-400'}`} />
          <p className={`text-sm ${dragOver ? 'text-indigo-300' : 'text-zinc-300'}`}>
            <span className="font-semibold">Click to upload audio</span> or drag & drop
          </p>
          <p className="text-xs text-zinc-400">MP3, WAV, etc. (Analysis is simulated)</p>
          <input id="voice-sample-upload" type="file" accept="audio/*" className="hidden" onChange={handleFileChange} />
        </label>
        {data.voiceSampleFile && (
          <div className="mt-2 p-2 bg-zinc-950/70 rounded-md">
            <h4 className="text-xs font-medium text-zinc-200 mb-1">Uploaded Voice Sample:</h4>
            <div className="flex items-center space-x-2">
              <MicrophoneIcon className="w-5 h-5 text-indigo-300" />
              <p className="text-sm text-indigo-300 truncate flex-grow">{data.voiceSampleFile.name}</p>
              <button
                onClick={removeVoiceSample}
                className="text-red-400 hover:text-red-300 p-0.5 rounded-full"
                title="Remove voice sample"
              >
                <TrashIcon className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      <div>
        <label htmlFor="videoScript" className="block text-sm font-medium text-zinc-200 mb-1">Video Script</label>
        <textarea
          id="videoScript"
          rows={5}
          value={data.videoScript}
          onChange={(e) => handleChange('videoScript', e.target.value)}
          placeholder="Enter the script for your video narration here..."
          className="w-full bg-zinc-950 border border-zinc-700 text-white py-2 px-3 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
          required
        />
      </div>
      
      <div>
        <label htmlFor="targetLanguage" className="block text-sm font-medium text-zinc-200 mb-1">Target Language for Script (if translation needed)</label>
        <div className="relative">
          <select
            id="targetLanguage"
            value={data.targetLanguage}
            onChange={(e) => handleChange('targetLanguage', e.target.value)}
            className="w-full bg-zinc-950 border border-zinc-700 text-white py-2 px-3 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 appearance-none"
          >
            {/* Allowing general languages, assuming script might be English by default */}
            {LANGUAGE_OPTIONS.filter(lang => !["Python", "JavaScript", "Java", "C++", "C#", "Ruby", "Go", "Swift", "Kotlin", "PHP", "HTML", "CSS"].includes(lang)).map(opt => <option key={opt} value={opt}>{opt}</option>)}
          </select>
          <ChevronDownIcon className="w-5 h-5 text-zinc-400 absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none" />
        </div>
         <p className="mt-1 text-xs text-zinc-400">If script is not in English, ensure target language matches or is English for best voice style application.</p>
      </div>

      <div>
        <label htmlFor="customVoiceStylePrompt" className="block text-sm font-medium text-zinc-200 mb-1">Custom Voice Style Prompt (Overrides Sample Analysis)</label>
        <textarea
          id="customVoiceStylePrompt"
          rows={4}
          value={data.customVoiceStylePrompt}
          onChange={(e) => handleChange('customVoiceStylePrompt', e.target.value)}
          placeholder="e.g., Use a warm, confident Indian female voice..."
          className="w-full bg-zinc-950 border border-zinc-700 text-white py-2 px-3 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
        />
      </div>

      <div className="flex items-center">
        <input
          id="generateConceptImage"
          type="checkbox"
          checked={data.generateConceptImage}
          onChange={(e) => handleChange('generateConceptImage', e.target.checked)}
          className="h-4 w-4 text-indigo-500 border-zinc-700 rounded bg-zinc-950 focus:ring-indigo-500 focus:ring-offset-zinc-900"
        />
        <label htmlFor="generateConceptImage" className="ml-2 text-sm text-zinc-300">
          Generate Concept Image for Video
        </label>
      </div>

      <p className="mt-1 text-xs text-zinc-400">AI will attempt to match the voice style (from sample or prompt) and translate the script. A concept image can also be generated.</p>
    </div>
  );
};

export default VoiceStyleSyncForm;