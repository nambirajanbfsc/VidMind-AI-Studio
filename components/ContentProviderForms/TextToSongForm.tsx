import React from 'react';
import { TextToSongFormData } from '../../types';
import { SONG_MOOD_OPTIONS, SONG_LANGUAGE_OPTIONS } from '../../constants';
import { ChevronDownIcon } from '../icons';

interface TextToSongFormProps {
  data: TextToSongFormData;
  onChange: (data: TextToSongFormData) => void;
}

const TextToSongForm: React.FC<TextToSongFormProps> = ({ data, onChange }) => {
  const handleChange = <K extends keyof TextToSongFormData>(key: K, value: TextToSongFormData[K]) => {
    onChange({ ...data, [key]: value });
  };

  return (
    <div className="space-y-4">
      <div>
        <label htmlFor="lyrics" className="block text-sm font-medium text-gray-200 mb-1">Lyrics</label>
        <textarea
          id="lyrics"
          rows={8}
          value={data.lyrics}
          onChange={(e) => handleChange('lyrics', e.target.value)}
          placeholder="Enter your song lyrics here, or describe the theme if you want AI to generate them..."
          className="w-full bg-violet-700 border border-violet-600 text-white py-2 px-3 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-pink-500"
        />
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label htmlFor="mood" className="block text-sm font-medium text-gray-200 mb-1">Mood</label>
          <div className="relative">
            <select
              id="mood"
              value={data.mood}
              onChange={(e) => handleChange('mood', e.target.value)}
              className="w-full bg-violet-700 border border-violet-600 text-white py-2 px-3 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-pink-500 appearance-none"
            >
              {SONG_MOOD_OPTIONS.map(opt => <option key={opt} value={opt}>{opt}</option>)}
            </select>
            <ChevronDownIcon className="w-5 h-5 text-gray-400 absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none" />
          </div>
        </div>
        <div>
          <label htmlFor="songLanguage" className="block text-sm font-medium text-gray-200 mb-1">Language (Lyrics)</label>
          <div className="relative">
            <select
              id="songLanguage"
              value={data.language}
              onChange={(e) => handleChange('language', e.target.value)}
              className="w-full bg-violet-700 border border-violet-600 text-white py-2 px-3 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-pink-500 appearance-none"
            >
              {SONG_LANGUAGE_OPTIONS.map(opt => <option key={opt} value={opt}>{opt}</option>)}
            </select>
            <ChevronDownIcon className="w-5 h-5 text-gray-400 absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none" />
          </div>
        </div>
      </div>

      <div className="flex items-center">
        <input
          id="aiLyricEnhancement"
          type="checkbox"
          checked={data.aiLyricEnhancement}
          onChange={(e) => handleChange('aiLyricEnhancement', e.target.checked)}
          className="h-4 w-4 text-pink-600 border-violet-500 rounded bg-violet-700 focus:ring-pink-500 focus:ring-offset-violet-800"
        />
        <label htmlFor="aiLyricEnhancement" className="ml-2 text-sm text-gray-300">
          Enable AI Lyric Enhancer (Rewrite/Rhyme Assist)
        </label>
      </div>
       <p className="mt-1 text-xs text-gray-400">If lyrics are sparse, AI can help expand based on mood and theme.</p>
    </div>
  );
};

export default TextToSongForm;