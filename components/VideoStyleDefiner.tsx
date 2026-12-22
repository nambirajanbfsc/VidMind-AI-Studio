
import React, { useState } from 'react';
import { VideoSettingsData, VideoRatio, VideoStyle, VoiceGender, VoiceEmotion, MusicGenre, TextToVideoVoiceoverSettings, TextToVideoMusicSettings } from '../types'; 
import { 
    VIDEO_PLATFORM_PRESETS, 
    CUSTOM_ART_STYLE_OPTIONS,
    AI_VOICEOVER_SPEAKER_STYLES,
    AI_VOICEOVER_TONES,
    ALL_CONTENT_LANGUAGES,
    AI_MUSIC_GENRES,
    AI_BACKGROUND_AMBIANCE_TYPES,
    AI_CAMERA_ANGLES_SUGGESTIONS,
    AI_TRANSITIONS_SUGGESTIONS,
    VIDEO_RATIO_OPTIONS 
} from '../constants';
import { ChevronDownIcon, Cog8ToothIcon } from './icons';

interface VideoStyleDefinerProps {
  settings: VideoSettingsData;
  onChange: (settings: VideoSettingsData) => void;
  isReelMode?: boolean;
  hideMusicSettings?: boolean; 
}

const VideoStyleDefiner: React.FC<VideoStyleDefinerProps> = ({ settings, onChange, isReelMode = false, hideMusicSettings = false }) => {
  const [showAdvancedCinematography, setShowAdvancedCinematography] = useState(false);

  const handlePlatformPresetChange = (presetId: string) => {
    const preset = VIDEO_PLATFORM_PRESETS.find(p => p.id === presetId);
    if (preset) {
      onChange({ 
        ...settings, 
        platformPresetId: presetId,
        videoRatioOverride: preset.id === 'custom' ? (settings.videoRatioOverride || VideoRatio.SIXTEEN_NINE) : undefined,
      });
    }
  };
  
  const handleCustomArtStyleChange = (style: VideoStyle | string) => {
    onChange({ ...settings, customArtStyle: style });
  };

  const handleAudioSettingChange = <K extends keyof VideoSettingsData['audioSettings']>(
    key: K, 
    value: VideoSettingsData['audioSettings'][K]
  ) => {
    onChange({ ...settings, audioSettings: { ...settings.audioSettings, [key]: value } });
  };

  const handleVoiceoverSettingChange = <K extends keyof TextToVideoVoiceoverSettings>( 
    key: K, 
    value: TextToVideoVoiceoverSettings[K] 
  ) => {
    const currentVoiceoverSettings = settings.audioSettings.voiceoverSettings || {
        language: ALL_CONTENT_LANGUAGES[0], 
        speakerStyle: AI_VOICEOVER_SPEAKER_STYLES[0], 
        tone: VoiceEmotion.NEUTRAL,
        scriptForVoiceover: '',
    };
    onChange({ 
        ...settings, 
        audioSettings: { 
            ...settings.audioSettings, 
            voiceoverSettings: {
                ...currentVoiceoverSettings,
                [key]: value 
            }
        } 
    });
  };

  const handleMusicSettingChange = <K extends keyof TextToVideoMusicSettings>( 
    key: K, 
    value: TextToVideoMusicSettings[K] 
  ) => {
    const currentMusicSettings = settings.audioSettings.musicSettings || {
        genre: MusicGenre.CINEMATIC_ORCHESTRAL,
        mood: VoiceEmotion.NEUTRAL,
        customInstructions: '',
    };
     onChange({ 
        ...settings, 
        audioSettings: { 
            ...settings.audioSettings, 
            musicSettings: {
                ...currentMusicSettings,
                [key]: value 
            }
        } 
    });
  };
  
  const handleMainSettingChange = <K extends keyof VideoSettingsData>(
    key: K, value: VideoSettingsData[K]
  ) => {
    onChange({ ...settings, [key]: value});
  }

  const currentPreset = VIDEO_PLATFORM_PRESETS.find(p => p.id === settings.platformPresetId) || VIDEO_PLATFORM_PRESETS[0];

  return (
    <div className="space-y-5">
      <div>
        <label htmlFor="platformPreset" className="block text-sm font-medium text-gray-200 mb-1">Platform Preset</label>
        <div className="relative">
          <select
            id="platformPreset"
            value={settings.platformPresetId}
            onChange={(e) => handlePlatformPresetChange(e.target.value)}
            disabled={isReelMode}
            className="w-full bg-violet-700 border border-violet-600 text-white py-2 px-3 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-pink-500 appearance-none disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {VIDEO_PLATFORM_PRESETS.map(opt => <option key={opt.id} value={opt.id}>{opt.label}</option>)}
          </select>
          <ChevronDownIcon className="w-5 h-5 text-gray-400 absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none" />
        </div>
        <p className="text-xs text-gray-400 mt-1">Selected: {currentPreset.ratio}, {currentPreset.resolution}</p>
        {isReelMode && (
            <p className="text-xs text-pink-300 mt-1">Reels Creator is locked to 9:16 vertical format.</p>
        )}
      </div>

      {currentPreset.id === "custom" && !isReelMode && (
         <div>
            <label htmlFor="customVideoRatio" className="block text-sm font-medium text-gray-200 mb-1">Custom Video Ratio</label>
            <div className="relative">
                <select
                id="customVideoRatio"
                value={settings.videoRatioOverride || VideoRatio.SIXTEEN_NINE}
                onChange={(e) => handleMainSettingChange('videoRatioOverride', e.target.value as VideoRatio)}
                className="w-full bg-violet-700 border border-violet-600 text-white py-2 px-3 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-pink-500 appearance-none"
                >
                {VIDEO_RATIO_OPTIONS.map(opt => <option key={opt.id} value={opt.id}>{opt.label}</option>)}
                </select>
                <ChevronDownIcon className="w-5 h-5 text-gray-400 absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none" />
            </div>
            <p className="text-xs text-gray-400 mt-1">Note: Resolution for custom ratio is typically 'Best Effort by AI'.</p>
        </div>
      )}

      <div>
        <label htmlFor="customArtStyle" className="block text-sm font-medium text-gray-200 mb-1">Custom Art Style</label>
        <div className="relative">
          <select
            id="customArtStyle"
            value={settings.customArtStyle}
            onChange={(e) => handleCustomArtStyleChange(e.target.value as VideoStyle | string)}
            className="w-full bg-violet-700 border border-violet-600 text-white py-2 px-3 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-pink-500 appearance-none"
          >
            {CUSTOM_ART_STYLE_OPTIONS.map(opt => <option key={opt} value={opt}>{opt}</option>)}
          </select>
          <ChevronDownIcon className="w-5 h-5 text-gray-400 absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none" />
        </div>
      </div>
      
      <div>
        <button 
            onClick={() => setShowAdvancedCinematography(!showAdvancedCinematography)}
            className="w-full text-left text-pink-400 hover:text-pink-300 py-1.5 text-sm font-medium flex items-center"
            aria-expanded={showAdvancedCinematography}
            aria-controls="advanced-cinematography-settings"
        >
            <Cog8ToothIcon className="w-4 h-4 mr-1.5" />
            {showAdvancedCinematography ? 'Hide' : 'Show'} Advanced Cinematography (AI Suggestions)
            <ChevronDownIcon className={`w-4 h-4 ml-auto transition-transform ${showAdvancedCinematography ? 'rotate-180' : ''}`} />
        </button>
      </div>
      {showAdvancedCinematography && (
        <div id="advanced-cinematography-settings" className="space-y-3 p-3 bg-violet-900/40 rounded-md border border-violet-700">
            <div>
                <label htmlFor="cameraAngles" className="block text-xs font-medium text-gray-300 mb-0.5">Camera Angle Preferences</label>
                <div className="relative">
                    <select id="cameraAngles" value={settings.cameraAngles || AI_CAMERA_ANGLES_SUGGESTIONS[0]} onChange={(e) => handleMainSettingChange('cameraAngles', e.target.value)} className="w-full text-xs bg-violet-600 border-violet-500 text-white py-1.5 px-2 rounded-md appearance-none">
                        {AI_CAMERA_ANGLES_SUGGESTIONS.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                    </select>
                    <ChevronDownIcon className="w-4 h-4 text-gray-400 absolute right-2 top-1/2 transform -translate-y-1/2 pointer-events-none" />
                </div>
            </div>
            <div>
                <label htmlFor="transitions" className="block text-xs font-medium text-gray-300 mb-0.5">Transition Style Preferences</label>
                 <div className="relative">
                    <select id="transitions" value={settings.transitions || AI_TRANSITIONS_SUGGESTIONS[0]} onChange={(e) => handleMainSettingChange('transitions', e.target.value)} className="w-full text-xs bg-violet-600 border-violet-500 text-white py-1.5 px-2 rounded-md appearance-none">
                        {AI_TRANSITIONS_SUGGESTIONS.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                    </select>
                    <ChevronDownIcon className="w-4 h-4 text-gray-400 absolute right-2 top-1/2 transform -translate-y-1/2 pointer-events-none" />
                </div>
            </div>
        </div>
      )}


      <div className="pt-2 border-t border-violet-700">
        <h4 className="text-md font-semibold text-gray-100 mb-2">Audio Settings</h4>
        <div className="mb-3 p-3 bg-violet-700/30 rounded-md">
            <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="voiceoverEnabled" className="text-sm font-medium text-gray-200">AI Voiceover</label>
                <input id="voiceoverEnabled" type="checkbox" checked={settings.audioSettings.voiceoverEnabled} onChange={(e) => handleAudioSettingChange('voiceoverEnabled', e.target.checked)} className="h-4 w-4 text-pink-500 border-violet-500 rounded bg-violet-600 focus:ring-pink-500" />
            </div>
            {settings.audioSettings.voiceoverEnabled && (
                <div className="space-y-2.5 pl-1 pt-1.5 border-l-2 border-pink-500/50 ml-1">
                    <div>
                        <label htmlFor="voLanguage" className="block text-xs font-medium text-gray-300 mb-0.5">Language</label>
                        <div className="relative">
                            <select id="voLanguage" value={settings.audioSettings.voiceoverSettings?.language || ALL_CONTENT_LANGUAGES[0]} onChange={(e) => handleVoiceoverSettingChange('language', e.target.value)} className="w-full text-xs bg-violet-600 border-violet-500 text-white py-1.5 px-2 rounded-md appearance-none">
                                {ALL_CONTENT_LANGUAGES.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                            </select>
                            <ChevronDownIcon className="w-4 h-4 text-gray-400 absolute right-2 top-1/2 transform -translate-y-1/2 pointer-events-none" />
                        </div>
                    </div>
                    <div>
                        <label htmlFor="voSpeakerStyle" className="block text-xs font-medium text-gray-300 mb-0.5">Speaker Style</label>
                        <div className="relative">
                            <select id="voSpeakerStyle" value={settings.audioSettings.voiceoverSettings?.speakerStyle || AI_VOICEOVER_SPEAKER_STYLES[0]} onChange={(e) => handleVoiceoverSettingChange('speakerStyle', e.target.value as VoiceGender | string)} className="w-full text-xs bg-violet-600 border-violet-500 text-white py-1.5 px-2 rounded-md appearance-none">
                                {AI_VOICEOVER_SPEAKER_STYLES.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                            </select>
                            <ChevronDownIcon className="w-4 h-4 text-gray-400 absolute right-2 top-1/2 transform -translate-y-1/2 pointer-events-none" />
                        </div>
                    </div>
                    <div>
                        <label htmlFor="voTone" className="block text-xs font-medium text-gray-300 mb-0.5">Tone</label>
                        <div className="relative">
                            <select id="voTone" value={settings.audioSettings.voiceoverSettings?.tone || VoiceEmotion.NEUTRAL} onChange={(e) => handleVoiceoverSettingChange('tone', e.target.value as VoiceEmotion)} className="w-full text-xs bg-violet-600 border-violet-500 text-white py-1.5 px-2 rounded-md appearance-none">
                                {AI_VOICEOVER_TONES.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                            </select>
                            <ChevronDownIcon className="w-4 h-4 text-gray-400 absolute right-2 top-1/2 transform -translate-y-1/2 pointer-events-none" />
                        </div>
                    </div>
                     <div>
                        <label htmlFor="voScript" className="block text-xs font-medium text-gray-300 mb-0.5">Specific Script for Voiceover (Optional)</label>
                        <textarea id="voScript" rows={2} value={settings.audioSettings.voiceoverSettings?.scriptForVoiceover || ''} onChange={(e) => handleVoiceoverSettingChange('scriptForVoiceover', e.target.value)} placeholder="If empty, AI uses main prompt context" className="w-full text-xs bg-violet-600 border-violet-500 text-white py-1.5 px-2 rounded-md"/>
                    </div>
                </div>
            )}
        </div>
        
        {!hideMusicSettings && (
            <div className="mb-3 p-3 bg-violet-700/30 rounded-md">
                <div className="flex items-center justify-between mb-1.5">
                    <label htmlFor="musicEnabled" className="text-sm font-medium text-gray-200">Auto Music Scoring</label>
                    <input id="musicEnabled" type="checkbox" checked={settings.audioSettings.musicEnabled} onChange={(e) => handleAudioSettingChange('musicEnabled', e.target.checked)} className="h-4 w-4 text-pink-500 border-violet-500 rounded bg-violet-600 focus:ring-pink-500" />
                </div>
                {settings.audioSettings.musicEnabled && (
                    <div className="space-y-2.5 pl-1 pt-1.5 border-l-2 border-pink-500/50 ml-1">
                        <div>
                            <label htmlFor="musicGenre" className="block text-xs font-medium text-gray-300 mb-0.5">Music Genre</label>
                            <div className="relative">
                                <select id="musicGenre" value={settings.audioSettings.musicSettings?.genre || MusicGenre.CINEMATIC_ORCHESTRAL} onChange={(e) => handleMusicSettingChange('genre', e.target.value as MusicGenre)} className="w-full text-xs bg-violet-600 border-violet-500 text-white py-1.5 px-2 rounded-md appearance-none">
                                    {AI_MUSIC_GENRES.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                                </select>
                                <ChevronDownIcon className="w-4 h-4 text-gray-400 absolute right-2 top-1/2 transform -translate-y-1/2 pointer-events-none" />
                            </div>
                        </div>
                        <div>
                            <label htmlFor="musicMood" className="block text-xs font-medium text-gray-300 mb-0.5">Music Mood (Optional)</label>
                            <div className="relative">
                                <select id="musicMood" value={settings.audioSettings.musicSettings?.mood || VoiceEmotion.NEUTRAL} onChange={(e) => handleMusicSettingChange('mood', e.target.value as VoiceEmotion)} className="w-full text-xs bg-violet-600 border-violet-500 text-white py-1.5 px-2 rounded-md appearance-none">
                                    {AI_VOICEOVER_TONES.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                                </select>
                                <ChevronDownIcon className="w-4 h-4 text-gray-400 absolute right-2 top-1/2 transform -translate-y-1/2 pointer-events-none" />
                            </div>
                        </div>
                        <div>
                            <label htmlFor="musicCustomInstructions" className="block text-xs font-medium text-gray-300 mb-0.5">Custom Music Instructions (Optional)</label>
                            <input type="text" id="musicCustomInstructions" value={settings.audioSettings.musicSettings?.customInstructions || ''} onChange={(e) => handleMusicSettingChange('customInstructions', e.target.value)} placeholder="e.g., fast tempo, use synth pads" className="w-full text-xs bg-violet-600 border-violet-500 text-white py-1.5 px-2 rounded-md"/>
                        </div>
                    </div>
                )}
            </div>
        )}

        <div className="p-3 bg-violet-700/30 rounded-md">
            <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="ambianceEnabled" className="text-sm font-medium text-gray-200">Background Ambiance</label>
                <input id="ambianceEnabled" type="checkbox" checked={settings.audioSettings.backgroundAmbianceEnabled} onChange={(e) => handleAudioSettingChange('backgroundAmbianceEnabled', e.target.checked)} className="h-4 w-4 text-pink-500 border-violet-500 rounded bg-violet-600 focus:ring-pink-500" />
            </div>
            {settings.audioSettings.backgroundAmbianceEnabled && (
                <div className="pl-1 pt-1.5 border-l-2 border-pink-500/50 ml-1">
                    <label htmlFor="ambianceType" className="block text-xs font-medium text-gray-300 mb-0.5">Ambiance Type</label>
                    <div className="relative">
                        <select id="ambianceType" value={settings.audioSettings.backgroundAmbianceType || AI_BACKGROUND_AMBIANCE_TYPES[0]} onChange={(e) => handleAudioSettingChange('backgroundAmbianceType', e.target.value)} className="w-full text-xs bg-violet-600 border-violet-500 text-white py-1.5 px-2 rounded-md appearance-none">
                            {AI_BACKGROUND_AMBIANCE_TYPES.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                        </select>
                        <ChevronDownIcon className="w-4 h-4 text-gray-400 absolute right-2 top-1/2 transform -translate-y-1/2 pointer-events-none" />
                    </div>
                </div>
            )}
        </div>
      </div>
    </div>
  );
};

export default VideoStyleDefiner;
