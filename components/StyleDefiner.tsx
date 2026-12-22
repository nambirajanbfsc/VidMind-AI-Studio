
import React from 'react';
import { StyleSettingsData, VideoRatio, VideoStyle } from '../types';
import { VIDEO_RATIO_OPTIONS, VIDEO_STYLE_OPTIONS, VOICEOVER_LANGUAGES, VOICEOVER_STYLES } from '../constants';
import { ChevronDownIcon } from './icons';

interface StyleDefinerProps {
  settings: StyleSettingsData;
  onChange: (settings: StyleSettingsData) => void;
}

const StyleDefiner: React.FC<StyleDefinerProps> = ({ settings, onChange }) => {
  const handleChange = <K extends keyof StyleSettingsData,>(key: K, value: StyleSettingsData[K]) => {
    onChange({ ...settings, [key]: value });
  };

  const SelectField: React.FC<{label: string; value: string; options: readonly string[] | Array<{id: string; label: string}>; onChange: (value: string) => void;}> = ({ label, value, options, onChange: onSelectChange}) => (
    <div className="mb-4">
      <label className="block text-sm font-medium text-gray-200 mb-1">{label}</label>
      <div className="relative">
        <select
          value={value}
          onChange={(e) => onSelectChange(e.target.value)}
          className="w-full bg-violet-700 border border-violet-600 text-white py-2 px-3 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-pink-500 appearance-none"
        >
          {options.map((opt) => {
            const val = typeof opt === 'string' ? opt : opt.id;
            const displayLabel = typeof opt === 'string' ? opt : opt.label;
            return <option key={val} value={val}>{displayLabel}</option>;
          })}
        </select>
        <ChevronDownIcon className="w-5 h-5 text-gray-400 absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none" />
      </div>
    </div>
  );


  return (
    <div className="space-y-4">
      <SelectField 
        label="Video Ratio"
        value={settings.videoRatio}
        options={VIDEO_RATIO_OPTIONS}
        onChange={(val) => handleChange('videoRatio', val as VideoRatio)}
      />
      <SelectField 
        label="Video Style"
        value={settings.videoStyle}
        options={VIDEO_STYLE_OPTIONS}
        onChange={(val) => handleChange('videoStyle', val as VideoStyle)}
      />
      
      <div className="mb-4">
        <div className="flex items-center justify-between mb-1">
            <label className="block text-sm font-medium text-gray-200">Voiceover</label>
            <div className="flex items-center">
                <input
                id="noVoiceover"
                type="checkbox"
                checked={settings.noVoiceover}
                onChange={(e) => handleChange('noVoiceover', e.target.checked)}
                className="h-4 w-4 text-pink-600 border-violet-500 rounded bg-violet-700 focus:ring-pink-500 focus:ring-offset-violet-800"
                />
                <label htmlFor="noVoiceover" className="ml-2 text-sm text-gray-300">
                No Voiceover
                </label>
            </div>
        </div>
        {!settings.noVoiceover && (
          <div className="space-y-3 mt-2 p-3 bg-violet-700/50 rounded-md">
            <SelectField 
                label="Voiceover Language"
                value={settings.voiceoverLanguage}
                options={VOICEOVER_LANGUAGES}
                onChange={(val) => handleChange('voiceoverLanguage', val)}
            />
            <SelectField 
                label="Voiceover Style"
                value={settings.voiceoverStyle}
                options={VOICEOVER_STYLES}
                onChange={(val) => handleChange('voiceoverStyle', val)}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default StyleDefiner;