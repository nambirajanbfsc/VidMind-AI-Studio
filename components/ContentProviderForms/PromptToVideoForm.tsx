
import React, { useCallback, useState } from 'react';
import { TextToVideoFormData, VoiceEmotion, MusicGenre } from '../../types'; 
import { 
    AI_VOICEOVER_TONES, 
    AI_CAMERA_ANGLES_SUGGESTIONS, 
    AI_TRANSITIONS_SUGGESTIONS,
    AI_MOTION_SPEED_OPTIONS,
    AI_FPS_OPTIONS,
    AI_ACTOR_FACE_CUSTOMIZATION_OPTIONS,
    ALL_CONTENT_LANGUAGES,
    AI_MUSIC_GENRES
} from '../../constants';
import { UploadIcon, PhotoIcon, TrashIcon, ChevronDownIcon, MicrophoneIcon, SparklesIcon, MusicalNoteIcon } from '../icons';

interface PromptToVideoFormProps {
  data: TextToVideoFormData; 
  onChange: (data: TextToVideoFormData) => void; 
  isListening: boolean;
  onToggleListening: () => void;
}

const PromptToVideoForm: React.FC<PromptToVideoFormProps> = ({ data, onChange, isListening, onToggleListening }) => {
  const [dragOverImage, setDragOverImage] = useState(false);

  const handleChange = <K extends keyof TextToVideoFormData>( 
    key: K,
    value: TextToVideoFormData[K] 
  ) => {
    onChange({ ...data, [key]: value });
  };

  const handleImageFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      handleChange('imagePromptFile', event.target.files[0]);
    } else {
      handleChange('imagePromptFile', null);
    }
  };

  const handleDropImage = useCallback((event: React.DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    event.stopPropagation();
    setDragOverImage(false);
    if (event.dataTransfer.files && event.dataTransfer.files[0]) {
      if (event.dataTransfer.files[0].type.startsWith('image/')) {
        handleChange('imagePromptFile', event.dataTransfer.files[0]);
      } else {
        alert("Please upload a valid image file.");
      }
      event.dataTransfer.clearData();
    }
  }, [onChange, handleChange]); 

  const removeImage = () => {
    handleChange('imagePromptFile', null);
  };
  
  const [showAdvanced, setShowAdvanced] = useState(false);

  return (
    <div className="space-y-4">
      <div>
        <label htmlFor="textPrompt" className="block text-sm font-medium text-gray-200 mb-1">
          Main Video Prompt (Text)
        </label>
        <textarea
          id="textPrompt"
          rows={4}
          value={data.textPrompt}
          onChange={(e) => handleChange('textPrompt', e.target.value)}
          placeholder="Describe your video vision: scenes, characters, actions, overall style..."
          className="w-full bg-violet-700 border border-violet-600 text-white py-2 px-3 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-pink-500"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-200 mb-1">Voice Prompt (Optional)</label>
        <button
          type="button"
          onClick={onToggleListening}
          className={`w-full flex items-center justify-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white transition-colors
                        ${isListening ? 'bg-red-600 hover:bg-red-700' : 'bg-pink-500 hover:bg-pink-600'} 
                        focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-violet-800 focus:ring-pink-400`}
          aria-label={isListening ? 'Stop recording voice prompt' : 'Start recording voice prompt'}
        >
          <MicrophoneIcon className="w-5 h-5 mr-2" />
          {isListening ? 'Stop Recording' : 'Start Voice Prompt'}
        </button>
        {data.voicePromptTranscript && (
            <p className="mt-1 text-xs text-gray-400 bg-violet-900/50 p-1.5 rounded-md">
                Transcript: {data.voicePromptTranscript.length > 100 ? data.voicePromptTranscript.substring(0,97) + "..." : data.voicePromptTranscript}
            </p>
        )}
      </div>
      
      <div>
        <label className="block text-sm font-medium text-gray-200 mb-1">Image Prompt (Optional - for Style/Mood)</label>
        <label
          htmlFor="imagePromptFile"
          onDrop={handleDropImage}
          onDragOver={(e) => { e.preventDefault(); setDragOverImage(true); }}
          onDragLeave={() => setDragOverImage(false)}
          className={`flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-lg cursor-pointer transition-colors
                        ${dragOverImage ? 'border-pink-500 bg-pink-900/30' : 'border-violet-600 hover:border-violet-500 bg-violet-700 hover:bg-violet-600/70'}`}
        >
          <UploadIcon className={`w-8 h-8 mb-2 ${dragOverImage ? 'text-pink-400' : 'text-gray-400'}`} />
          <p className={`text-sm ${dragOverImage ? 'text-pink-300' : 'text-gray-300'}`}>
            <span className="font-semibold">Upload style image</span> or drag & drop
          </p>
          <input id="imagePromptFile" type="file" accept="image/*" className="hidden" onChange={handleImageFileChange} />
        </label>
        {data.imagePromptFile && (
          <div className="mt-2 p-1.5 bg-violet-700/50 rounded-md">
            <div className="flex items-center space-x-2">
              <PhotoIcon className="w-5 h-5 text-pink-300" />
              <p className="text-sm text-pink-300 truncate flex-grow">{data.imagePromptFile.name}</p>
              <button onClick={removeImage} className="text-red-400 hover:text-red-300 p-0.5" title="Remove image" aria-label="Remove uploaded style image">
                <TrashIcon className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
            <label htmlFor="emotionMood" className="block text-sm font-medium text-gray-200 mb-1">Overall Emotion/Mood</label>
            <div className="relative">
                <select
                id="emotionMood"
                value={data.emotionMood || VoiceEmotion.NEUTRAL}
                onChange={(e) => handleChange('emotionMood', e.target.value as VoiceEmotion)}
                className="w-full bg-violet-700 border border-violet-600 text-white py-2 px-3 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-pink-500 appearance-none"
                >
                {AI_VOICEOVER_TONES.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                </select>
                <ChevronDownIcon className="w-5 h-5 text-gray-400 absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none" />
            </div>
        </div>
        <div>
            <label htmlFor="numScenes" className="block text-sm font-medium text-gray-200 mb-1">Target No. of Scenes (Optional)</label>
            <input
                type="number"
                id="numScenes"
                value={data.numScenes || ''}
                onChange={(e) => handleChange('numScenes', e.target.value ? parseInt(e.target.value, 10) : undefined)}
                placeholder="e.g., 5"
                min="1"
                className="w-full bg-violet-700 border border-violet-600 text-white py-2 px-3 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-pink-500 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
            />
        </div>
      </div>
      
      <div>
        <label htmlFor="sceneDescriptions" className="block text-sm font-medium text-gray-200 mb-1">
          Scene Ideas / Script Snippets (Optional)
        </label>
        <textarea
          id="sceneDescriptions"
          rows={3}
          value={data.sceneDescriptions || ''}
          onChange={(e) => handleChange('sceneDescriptions', e.target.value)}
          placeholder="e.g., Scene 1: Sunrise over mountains. Scene 2: Character discovers ancient artifact..."
          className="w-full bg-violet-700 border border-violet-600 text-white py-2 px-3 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-pink-500"
        />
      </div>

      {/* New AI Soundtrack Section */}
      <div className="bg-violet-800/60 p-4 rounded-md border border-violet-600">
        <h3 className="text-sm font-semibold text-pink-300 flex items-center mb-3">
            <MusicalNoteIcon className="w-4 h-4 mr-2" />
            AI Soundtrack & Audio
        </h3>
        <div className="space-y-4">
            <div className="flex items-center">
                <input 
                    id="musicEnabled" 
                    type="checkbox" 
                    checked={data.musicEnabled} 
                    onChange={(e) => handleChange('musicEnabled', e.target.checked)} 
                    className="h-4 w-4 text-pink-600 border-violet-500 rounded bg-violet-700 focus:ring-pink-500 focus:ring-offset-violet-800" 
                />
                <label htmlFor="musicEnabled" className="ml-2 text-sm text-gray-200">Generate Background Music</label>
            </div>
            
            {data.musicEnabled && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pl-6 border-l-2 border-pink-500/30">
                    <div>
                        <label htmlFor="musicGenre" className="block text-xs font-medium text-gray-300 mb-1">Music Genre</label>
                        <div className="relative">
                            <select 
                                id="musicGenre" 
                                value={data.musicGenre || MusicGenre.CINEMATIC_ORCHESTRAL} 
                                onChange={(e) => handleChange('musicGenre', e.target.value as MusicGenre)} 
                                className="w-full text-xs bg-violet-700 border border-violet-500 text-white py-2 px-2 rounded-md appearance-none"
                            >
                                {AI_MUSIC_GENRES.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                            </select>
                            <ChevronDownIcon className="w-4 h-4 text-gray-400 absolute right-2 top-1/2 transform -translate-y-1/2 pointer-events-none" />
                        </div>
                    </div>
                    <div>
                        <label htmlFor="musicMood" className="block text-xs font-medium text-gray-300 mb-1">Music Mood</label>
                        <div className="relative">
                            <select 
                                id="musicMood" 
                                value={data.musicMood || VoiceEmotion.NEUTRAL} 
                                onChange={(e) => handleChange('musicMood', e.target.value as VoiceEmotion)} 
                                className="w-full text-xs bg-violet-700 border border-violet-500 text-white py-2 px-2 rounded-md appearance-none"
                            >
                                {AI_VOICEOVER_TONES.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                            </select>
                            <ChevronDownIcon className="w-4 h-4 text-gray-400 absolute right-2 top-1/2 transform -translate-y-1/2 pointer-events-none" />
                        </div>
                    </div>
                    <div className="md:col-span-2">
                        <label htmlFor="musicPrompt" className="block text-xs font-medium text-gray-300 mb-1">Custom Music Instructions (Optional)</label>
                        <input 
                            type="text" 
                            id="musicPrompt" 
                            value={data.musicPrompt || ''} 
                            onChange={(e) => handleChange('musicPrompt', e.target.value)} 
                            placeholder="e.g., Slow build-up, use synthesizers, match the pacing of the action..." 
                            className="w-full text-xs bg-violet-700 border border-violet-500 text-white py-2 px-2 rounded-md" 
                        />
                    </div>
                </div>
            )}
        </div>
      </div>

      <div>
        <button 
            onClick={() => setShowAdvanced(!showAdvanced)}
            className="w-full text-left text-pink-400 hover:text-pink-300 py-2 text-sm font-medium flex items-center"
            aria-expanded={showAdvanced}
            aria-controls="advanced-video-controls"
        >
            <ChevronDownIcon className={`w-5 h-5 mr-1 transition-transform ${showAdvanced ? 'rotate-180' : ''}`} />
            {showAdvanced ? 'Hide' : 'Show'} Advanced Controls (Conceptual)
        </button>
      </div>

      {showAdvanced && (
        <div id="advanced-video-controls" className="space-y-4 p-3 bg-violet-900/30 rounded-md border border-violet-700">
            <h4 className="text-md font-semibold text-gray-200 mb-2 border-b border-violet-600 pb-1">Advanced Options (Conceptual)</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-3">
                <div className="flex items-center">
                    <input id="applyLUTsColorGrading" type="checkbox" checked={!!data.applyLUTsColorGrading} onChange={(e) => handleChange('applyLUTsColorGrading', e.target.checked)} className="h-4 w-4 text-pink-500 border-violet-500 rounded bg-violet-700 focus:ring-pink-500" />
                    <label htmlFor="applyLUTsColorGrading" className="ml-2 text-sm text-gray-300">Apply LUTs/Color Grading</label>
                </div>
                <div className="flex items-center">
                    <input id="generateSubtitles" type="checkbox" checked={!!data.generateSubtitles} onChange={(e) => handleChange('generateSubtitles', e.target.checked)} className="h-4 w-4 text-pink-500 border-violet-500 rounded bg-violet-700 focus:ring-pink-500" />
                    <label htmlFor="generateSubtitles" className="ml-2 text-sm text-gray-300">Generate Subtitles</label>
                </div>
                {data.generateSubtitles && (
                     <div>
                        <label htmlFor="subtitleLanguage" className="block text-xs font-medium text-gray-400 mb-0.5">Subtitle Language</label>
                        <div className="relative">
                            <select id="subtitleLanguage" value={data.subtitleLanguage || ALL_CONTENT_LANGUAGES[0]} onChange={(e) => handleChange('subtitleLanguage', e.target.value)} className="w-full text-xs bg-violet-600 border-violet-500 text-white py-1.5 px-2 rounded-md appearance-none">
                                {ALL_CONTENT_LANGUAGES.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                            </select>
                            <ChevronDownIcon className="w-4 h-4 text-gray-400 absolute right-2 top-1/2 transform -translate-y-1/2 pointer-events-none" />
                        </div>
                    </div>
                )}
                <div className="flex items-center">
                    <input id="alignScriptToScene" type="checkbox" checked={!!data.alignScriptToScene} onChange={(e) => handleChange('alignScriptToScene', e.target.checked)} className="h-4 w-4 text-pink-500 border-violet-500 rounded bg-violet-700 focus:ring-pink-500" />
                    <label htmlFor="alignScriptToScene" className="ml-2 text-sm text-gray-300">Auto-align Script to Scene</label>
                </div>
                <div className="flex items-center">
                    <input id="useGreenScreen" type="checkbox" checked={!!data.useGreenScreenVirtualStudio} onChange={(e) => handleChange('useGreenScreenVirtualStudio', e.target.checked)} className="h-4 w-4 text-pink-500 border-violet-500 rounded bg-violet-700 focus:ring-pink-500" />
                    <label htmlFor="useGreenScreen" className="ml-2 text-sm text-gray-300">Use Green Screen / Virtual Studio</label>
                </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-x-4 gap-y-3 pt-2">
                <div>
                    <label htmlFor="motionSpeed" className="block text-xs font-medium text-gray-400 mb-0.5">Motion Speed</label>
                     <div className="relative">
                        <select id="motionSpeed" value={data.motionSpeed || AI_MOTION_SPEED_OPTIONS[0]} onChange={(e) => handleChange('motionSpeed', e.target.value as any)} className="w-full text-xs bg-violet-600 border-violet-500 text-white py-1.5 px-2 rounded-md appearance-none">
                            {AI_MOTION_SPEED_OPTIONS.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                        </select>
                        <ChevronDownIcon className="w-4 h-4 text-gray-400 absolute right-2 top-1/2 transform -translate-y-1/2 pointer-events-none" />
                    </div>
                </div>
                <div>
                    <label htmlFor="fps" className="block text-xs font-medium text-gray-400 mb-0.5">FPS</label>
                     <div className="relative">
                        <select id="fps" value={data.fps || AI_FPS_OPTIONS[1]} onChange={(e) => handleChange('fps', e.target.value as any)} className="w-full text-xs bg-violet-600 border-violet-500 text-white py-1.5 px-2 rounded-md appearance-none">
                            {AI_FPS_OPTIONS.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                        </select>
                        <ChevronDownIcon className="w-4 h-4 text-gray-400 absolute right-2 top-1/2 transform -translate-y-1/2 pointer-events-none" />
                    </div>
                </div>
                 <div>
                    <label htmlFor="aiActorFaceCustomization" className="block text-xs font-medium text-gray-400 mb-0.5">AI Actor/Face Style</label>
                     <div className="relative">
                        <select id="aiActorFaceCustomization" value={data.aiActorFaceCustomization || AI_ACTOR_FACE_CUSTOMIZATION_OPTIONS[0]} onChange={(e) => handleChange('aiActorFaceCustomization', e.target.value as any)} className="w-full text-xs bg-violet-600 border-violet-500 text-white py-1.5 px-2 rounded-md appearance-none">
                            {AI_ACTOR_FACE_CUSTOMIZATION_OPTIONS.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                        </select>
                        <ChevronDownIcon className="w-4 h-4 text-gray-400 absolute right-2 top-1/2 transform -translate-y-1/2 pointer-events-none" />
                    </div>
                </div>
            </div>
             <div>
                <label htmlFor="sceneScriptingWithCharacters" className="block text-xs font-medium text-gray-400 mt-2 mb-0.5">Detailed Script with Characters (Overrides above scene ideas)</label>
                <textarea id="sceneScriptingWithCharacters" rows={2} value={data.sceneScriptingWithCharacters || ''} onChange={(e) => handleChange('sceneScriptingWithCharacters', e.target.value)} placeholder="Full screenplay format..." className="w-full text-xs bg-violet-600 border-violet-500 text-white py-1 px-2 rounded-md" />
            </div>

            <button 
                type="button" 
                onClick={() => handleChange('textPrompt', (data.textPrompt || "") + " Please refine this prompt for clarity and impact.")} 
                className="mt-2 text-xs bg-pink-600 hover:bg-pink-700 text-white py-1.5 px-3 rounded-md flex items-center space-x-1"
                title="Simulates AI refining the main text prompt"
            >
                <SparklesIcon className="w-3 h-3"/>
                <span>Auto-Refine Prompt (Conceptual)</span>
            </button>
        </div>
      )}

      <p className="mt-1 text-xs text-gray-400">Combine text, voice, music, and image inputs to define your video. Refine with detailed style settings in the next step.</p>
    </div>
  );
};

export default PromptToVideoForm;
