import React from 'react';
import { SparklesIcon } from './icons';
import { InputType } from '../types';

interface PreviewAreaProps {
  isGenerating: boolean;
  progress: number;
  message: string;
  storyboardText?: string | null;
  conceptImageUrl?: string | null;
  selectedInputType?: InputType;
}

const getTipForTool = (selectedInputType?: InputType): string => {
  switch (selectedInputType) {
    case InputType.REELS_CREATOR:
      return 'Write your concept and choose a template to generate a ready-to-shoot 9:16 Reel script, timed captions, and camera storyboard.';
    case InputType.TEXT_TO_VIDEO_GENERATOR:
      return 'Describe your video idea and settings to generate a detailed shot-by-shot storyboard and voiceover script.';
    case InputType.AI_PRODUCT_AD_CREATOR:
      return 'Enter your product details to create a timestamped commercial script with shot cues and call-to-action.';
    case InputType.ENHANCE_VIDEO:
      return 'Upload a video up to 18 MB to get scene-level color, audio, pacing, and editing recommendations.';
    case InputType.AUDIO_TRANSCRIBE:
      return 'Upload an audio file or record directly from your microphone for accurate Gemini Audio transcription.';
    case InputType.CHARACTER_STUDIO:
      return 'Configure recurring video characters with custom avatars, voice presets, and delivery styles. Preview voices live, auto-build profiles with AI, or assign avatars to specific scenes inside script and video tools.';
    case InputType.AI_PRESENTATION_ASSISTANT:
      return 'Provide your topic and outline to generate a complete slide deck with titles, content, and speaker notes.';
    case InputType.AI_BLOG_POST_WRITER:
      return 'Enter your topic, keywords, and tone to generate a structured SEO-ready article with voiceover playback.';
    case InputType.TEXT_TO_SONG:
      return 'Share your lyrics idea and mood to create structured song lyrics and a musical arrangement guide.';
    case InputType.IMAGE_TO_PROMPT:
    case InputType.AI_PROMPT_REVERSER_TRANSLATOR:
      return 'Upload any image to extract a detailed descriptive prompt and optionally translate it.';
    case InputType.TEXT_TO_IMAGE_GENERATOR:
    case InputType.IMAGE_TO_AI_IMAGE:
    case InputType.PIXEL_ART_GENERATOR:
    case InputType.SOCIAL_MEDIA_TEMPLATE_GENERATOR:
    case InputType.AVENGERS_AVATAR_GENERATOR:
    case InputType.AI_AGE_MORPH_GENERATOR:
      return 'Direct image generation requires a billing-enabled Gemini API key in Settings > Secrets.';
    default:
      return 'Select a tool, enter your content, and click Generate. Finished creations save automatically to your Dashboard.';
  }
};

const PreviewArea: React.FC<PreviewAreaProps> = ({
  isGenerating,
  progress,
  message,
  storyboardText,
  conceptImageUrl,
  selectedInputType,
}) => {
  if (isGenerating) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center text-center p-6 space-y-4">
        <div className="w-14 h-14 rounded-2xl bg-indigo-600/20 border border-indigo-500/40 flex items-center justify-center">
          <SparklesIcon className="w-7 h-7 text-indigo-400 animate-pulse" />
        </div>
        <h3 className="text-lg font-semibold text-white">{message || 'Generating...'}</h3>

        {conceptImageUrl && (
          <div className="p-2 bg-zinc-950 border border-zinc-800 rounded-xl">
            <img
              src={conceptImageUrl}
              alt="Generated Concept"
              className="max-w-xs max-h-32 rounded-lg mx-auto"
            />
          </div>
        )}

        {storyboardText && progress < 100 && (
          <div className="w-full max-w-md bg-zinc-950 border border-zinc-800 p-3 rounded-xl text-left max-h-28 overflow-y-auto">
            <p className="text-xs text-zinc-400 line-clamp-4 whitespace-pre-wrap">
              {storyboardText}
            </p>
          </div>
        )}

        <div className="w-full max-w-md bg-zinc-800 rounded-full h-2 overflow-hidden">
          <div
            className="bg-indigo-500 h-2 rounded-full transition-all duration-300 ease-out"
            style={{ width: `${Math.min(100, Math.max(5, progress))}%` }}
          />
        </div>
        <p className="text-xs text-zinc-400">{Math.round(progress)}% complete</p>
      </div>
    );
  }

  return (
    <div className="w-full h-full flex flex-col items-center justify-center text-center p-8 bg-zinc-950/50 border border-dashed border-zinc-800 rounded-2xl">
      <div className="w-16 h-16 rounded-2xl bg-zinc-900 border border-zinc-800 flex items-center justify-center mb-5">
        <SparklesIcon className="w-8 h-8 text-indigo-400" />
      </div>
      <h3 className="text-xl font-semibold text-white mb-2">Studio Canvas</h3>
      <p className="text-sm text-zinc-400 max-w-md leading-relaxed">
        {getTipForTool(selectedInputType)}
      </p>
    </div>
  );
};

export default PreviewArea;
