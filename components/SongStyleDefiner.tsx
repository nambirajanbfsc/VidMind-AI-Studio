import React from 'react';
import { SongStyleSettingsData, VoiceGender, VoiceEmotion, VocalStyle, SongStructure, MusicGenre } from '../types';
import { 
    VOICE_GENDER_OPTIONS, 
    VOICE_EMOTION_OPTIONS, 
    SONG_LANGUAGE_OPTIONS, 
    VOCAL_STYLE_OPTIONS, 
    SONG_STRUCTURE_OPTIONS, 
    MUSIC_GENRE_OPTIONS,
    KEY_SIGNATURE_OPTIONS,
    MIN_TEMPO_BPM,
    MAX_TEMPO_BPM
} from '../constants';
import { ChevronDownIcon } from './icons';

interface SongStyleDefinerProps {
  settings: SongStyleSettingsData;
  onChange: (settings: SongStyleSettingsData) => void;
}

const SongStyleDefiner: React.FC<SongStyleDefinerProps> = ({ settings, onChange }) => {
  const handleChange = <K extends keyof SongStyleSettingsData>(key: K, value: SongStyleSettingsData[K]) => {
    onChange({ ...settings, [key]: value });
  };

  const SelectField: React.FC<{
    label: string; 
    value: string; 
    options: readonly string[]; 
    onChange: (value: string) => void;
    disabled?: boolean;
  }> = ({ label, value, options, onChange: onSelectChange, disabled}) => (
    <div>
      <label className="block text-sm font-medium text-gray-200 mb-1">{label}</label>
      <div className="relative">
        <select
          value={value}
          onChange={(e) => onSelectChange(e.target.value)}
          disabled={disabled}
          className="w-full bg-violet-700 border border-violet-600 text-white py-2 px-3 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-pink-500 appearance-none disabled:opacity-50"
        >
          {options.map((opt) => (
            <option key={opt} value={opt}>{opt}</option>
          ))}
        </select>
        <ChevronDownIcon className="w-5 h-5 text-gray-400 absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none" />
      </div>
    </div>
  );

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <SelectField 
          label="Vocal Gender"
          value={settings.voiceGender}
          options={VOICE_GENDER_OPTIONS}
          onChange={(val) => handleChange('voiceGender', val as VoiceGender)}
        />
        <SelectField 
          label="Vocal Emotion"
          value={settings.voiceEmotion}
          options={VOICE_EMOTION_OPTIONS}
          onChange={(val) => handleChange('voiceEmotion', val as VoiceEmotion)}
          disabled={settings.voiceGender === VoiceGender.NONE}
        />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <SelectField 
          label="Vocal Language"
          value={settings.voiceLanguage}
          options={SONG_LANGUAGE_OPTIONS}
          onChange={(val) => handleChange('voiceLanguage', val)}
          disabled={settings.voiceGender === VoiceGender.NONE}
        />
        <SelectField 
          label="Vocal Style"
          value={settings.vocalStyle}
          options={VOCAL_STYLE_OPTIONS}
          onChange={(val) => handleChange('vocalStyle', val as VocalStyle)}
          disabled={settings.voiceGender === VoiceGender.NONE}
        />
      </div>
      <hr className="border-violet-600" />
       <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <SelectField 
          label="Music Genre"
          value={settings.musicGenre}
          options={MUSIC_GENRE_OPTIONS}
          onChange={(val) => handleChange('musicGenre', val as MusicGenre)}
        />
         <SelectField 
          label="Key Signature"
          value={settings.keySignature}
          options={KEY_SIGNATURE_OPTIONS}
          onChange={(val) => handleChange('keySignature', val)}
        />
      </div>

      <div>
        <label htmlFor="tempoBPM" className="block text-sm font-medium text-gray-200 mb-1">Tempo (BPM): {settings.tempoBPM}</label>
        <input
          id="tempoBPM"
          type="range"
          min={MIN_TEMPO_BPM}
          max={MAX_TEMPO_BPM}
          value={settings.tempoBPM}
          onChange={(e) => handleChange('tempoBPM', parseInt(e.target.value, 10))}
          className="w-full h-2 bg-violet-600 rounded-lg appearance-none cursor-pointer accent-pink-500"
        />
      </div>
      
      <hr className="border-violet-600" />
      <SelectField 
          label="Song Structure"
          value={settings.songStructure}
          options={SONG_STRUCTURE_OPTIONS}
          onChange={(val) => handleChange('songStructure', val as SongStructure)}
        />
      {settings.songStructure === SongStructure.CUSTOM && (
        <div>
            <label htmlFor="customStructure" className="block text-sm font-medium text-gray-200 mb-1">Custom Structure Details</label>
            <textarea
            id="customStructure"
            rows={2}
            value={settings.customStructureDetails || ''}
            onChange={(e) => handleChange('customStructureDetails', e.target.value)}
            placeholder="e.g., Intro - Verse 1 - Pre-Chorus - Chorus - Guitar Solo - Chorus - Outro"
            className="w-full bg-violet-700 border border-violet-600 text-white py-2 px-3 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-pink-500"
            />
        </div>
      )}

      <div className="flex space-x-6">
        <div className="flex items-center">
            <input
            id="introFade"
            type="checkbox"
            checked={settings.introFade}
            onChange={(e) => handleChange('introFade', e.target.checked)}
            className="h-4 w-4 text-pink-600 border-violet-500 rounded bg-violet-700 focus:ring-pink-500 focus:ring-offset-violet-800"
            />
            <label htmlFor="introFade" className="ml-2 text-sm text-gray-300">
            Intro Fade-in
            </label>
        </div>
        <div className="flex items-center">
            <input
            id="outroFade"
            type="checkbox"
            checked={settings.outroFade}
            onChange={(e) => handleChange('outroFade', e.target.checked)}
            className="h-4 w-4 text-pink-600 border-violet-500 rounded bg-violet-700 focus:ring-pink-500 focus:ring-offset-violet-800"
            />
            <label htmlFor="outroFade" className="ml-2 text-sm text-gray-300">
            Outro Fade-out
            </label>
        </div>
      </div>
    </div>
  );
};

export default SongStyleDefiner;