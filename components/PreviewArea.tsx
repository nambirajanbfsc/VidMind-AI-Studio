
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
      <div className="w-full h-full flex flex-col items-center justify-center text-center p-4 space-y-3">
        <SparklesIcon className="w-12 h-12 md:w-16 md:h-16 text-pink-400 animate-pulse" />
        <h3 className="text-lg md:text-xl font-semibold text-gray-100">{message}</h3>
        
        {conceptImageUrl && (
            <div className="mt-2 p-2 bg-violet-900/70 rounded-md">
                <p className="text-xs text-pink-200 font-semibold mb-1">
                    { selectedInputType === InputType.AI_PRESENTATION_ASSISTANT ? "Current Slide Visual Concept:" :
                      selectedInputType === InputType.AI_BLOG_POST_WRITER ? "Featured Image Concept:" : 
                      "Generated Concept Image:"}
                </p>
                <img src={conceptImageUrl} alt="Generated Concept" className="max-w-xs max-h-32 rounded-md mx-auto" />
            </div>
        )}
        {storyboardText && progress < 100 && (
             <div className="w-full max-w-md bg-violet-900/70 p-2 rounded-md text-left max-h-24 overflow-y-auto">
                <p className="text-xs text-pink-200 font-semibold">
                    { selectedInputType === InputType.AI_PRODUCT_AD_CREATOR && message.toLowerCase().includes("prompt") ? "Video Ad Prompt (for veo-3.0-generate-preview):" :
                      selectedInputType === InputType.AI_PRESENTATION_ASSISTANT ? "Current Slide Content (Preview):" :
                      selectedInputType === InputType.AI_BLOG_POST_WRITER ? "Blog Content (Preview):" : 
                      selectedInputType === InputType.PIXEL_ART_GENERATOR && message.toLowerCase().includes("constructing") ? "Pixel Art Prompt (for Imagen):" :
                      (selectedInputType === InputType.TEXT_TO_VIDEO_GENERATOR && message.toLowerCase().includes("constructing")) ? "Video Plan (Preview):" :
                      (selectedInputType === InputType.REELS_CREATOR && message.toLowerCase().includes("analyzing")) ? "Reel Script Analysis (Preview):" :
                      (selectedInputType === InputType.SOCIAL_MEDIA_TEMPLATE_GENERATOR && message.toLowerCase().includes("constructing")) ? "Social Template Prompt (Preview):" :
                      (selectedInputType === InputType.IMAGE_TO_PROMPT && message.toLowerCase().includes("analyzing")) ? "Image Analysis (Preview):" :
                      "Storyboard (preview):"
                    }
                </p>
                <p className="text-xs text-gray-300 line-clamp-3 whitespace-pre-wrap">{storyboardText}</p>
            </div>
        )}

        <div className="w-full max-w-md bg-violet-700 rounded-full h-2.5">
          <div 
            className="bg-pink-500 h-2.5 rounded-full transition-all duration-300 ease-linear" 
            style={{ width: `${progress}%` }}
          ></div>
        </div>
        <p className="text-sm text-gray-300">{progress}% complete</p>
      </div>
    );
  }

  return (
    <div className="w-full h-full flex flex-col items-center justify-center text-center p-8 bg-violet-800/50 rounded-lg">
      <img src="https://picsum.photos/seed/vidmindcanvas/300/200" alt="VidMind Canvas Inspiration" className="rounded-lg mb-6 shadow-lg opacity-70 max-w-[300px]" />
      <h3 className="text-2xl font-semibold text-pink-400 mb-2">Your Creative Canvas</h3>
      <p className="text-gray-300 max-w-md">
        Select your input, define your style, and hit 'Generate'. 
        Your AI-powered creation will appear here once generated.
      </p>
      <div className="mt-6 text-sm text-gray-400 space-y-1">
        {selectedInputType === InputType.REELS_CREATOR ? (
           <p>📱 Tip: For "Reels Creator", write your script, choose a template and style, and the AI (simulating veo-3.0-generate-preview) will generate a complete, vertical video with synced audio and captions!</p>
        ) : selectedInputType === InputType.AVENGERS_AVATAR_GENERATOR ? (
           <p>🦸 Tip: For "Avengers Style Avatar", upload a photo, set styles, then click 'Generate Superhero Avatar' for an instant transformation, ensuring your face is matched!</p>
        ) : selectedInputType === InputType.AI_PRODUCT_AD_CREATOR ? ( 
          <p>🛍️ Tip: For "AI Product Video Ad", fill in product details to get an AI-generated video ad (simulated veo-3.0-generate-preview).</p>
        ) : selectedInputType === InputType.AI_PRESENTATION_ASSISTANT ? ( 
          <p>📊 Tip: For "AI Presentation Assistant", provide your topic and outline to generate a full presentation draft with slides, visuals, and notes.</p>
        ) : selectedInputType === InputType.AI_BLOG_POST_WRITER ? ( 
          <p>✍️ Tip: For "AI Blog Post Writer", provide topic, style, and length to get a draft blog post with an optional featured image.</p>
        ) : selectedInputType === InputType.PIXEL_ART_GENERATOR ? (
          <p>🎨 Tip: For "Pixel Art Generator", describe your scene, choose a style (e.g., 8-bit, 16-bit) and target resolution appearance. The AI will craft the pixel art image!</p>
        ) : selectedInputType === InputType.TEXT_TO_VIDEO_GENERATOR ? (
          <p>🎬 Tip: For "Text to Video Generator", describe your video, optionally add voice or image prompts, and configure settings. AI (simulating veo-3.0-generate-preview) will generate the video!</p>
        ) : selectedInputType === InputType.SOCIAL_MEDIA_TEMPLATE_GENERATOR ? (
          <p>📱 <strong>Important Tip for "Social Templates":</strong> The AI <em>generates a new image template</em>. If you upload a logo/poster, the AI is instructed to design <em>placeholder areas</em> and generate visuals within them to simulate where your items would go. It does <strong>not</strong> directly embed your uploaded files. Describe your logo/poster in "Additional Details" in Step 2 to help the AI better mimic their style in the generated placeholders.</p>
        ) : selectedInputType === InputType.IMAGE_TO_PROMPT ? (
          <p>🖼️➡️📝 Tip: For "Image to Prompt", upload any image, and the AI will analyze it to generate a detailed text prompt that could be used to recreate or describe the image.</p>
        ) : (
          <>
            <p>📜 Tip: "Idea/PDF to Script" will generate a textual script ready for production.</p>
          </>
        )}
      </div>
    </div>
  );
};

export default PreviewArea;
